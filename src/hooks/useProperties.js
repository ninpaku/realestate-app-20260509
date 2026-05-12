import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'

export function useProperties() {
  const { user } = useAuth()
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // 自分が登録した物件を新しい順に取得
  const fetchProperties = async () => {
    setLoading(true)
    setError(null)

    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setError('物件の取得に失敗しました')
    } else {
      setProperties(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (user) fetchProperties()
  }, [user])

  // 物件を新規登録し、成功したらローカルのstateを更新（再フェッチ不要）
  const addProperty = async (propertyData) => {
    const { data, error } = await supabase
      .from('properties')
      .insert([{ ...propertyData, user_id: user.id }])
      .select()
      .single()

    if (error) return { error: '物件の登録に失敗しました' }

    setProperties((prev) => [data, ...prev])
    return { data }
  }

  // 物件情報を更新し、成功したらローカルのstateを差し替え（再フェッチ不要）
  const updateProperty = async (id, propertyData) => {
    const { data, error } = await supabase
      .from('properties')
      .update(propertyData)
      .eq('id', id)
      .select()
      .single()

    if (error) return { error: '物件の更新に失敗しました' }

    setProperties((prev) => prev.map((p) => (p.id === id ? data : p)))
    return { data }
  }

  // 物件を削除し、成功したらローカルのstateから除去（再フェッチ不要）
  const deleteProperty = async (id) => {
    const { error } = await supabase
      .from('properties')
      .delete()
      .eq('id', id)

    if (error) return { error: '物件の削除に失敗しました' }

    setProperties((prev) => prev.filter((p) => p.id !== id))
    return {}
  }

  return { properties, loading, error, addProperty, updateProperty, deleteProperty }
}
