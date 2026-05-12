import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useProperties } from '../hooks/useProperties'
import { PropertyModal } from '../components/PropertyModal'

export function Properties() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const { properties, loading, error, addProperty, updateProperty, deleteProperty } =
    useProperties()

  // モーダルの開閉状態と編集対象の物件
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProperty, setEditingProperty] = useState(null)

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  // 新規登録モードでモーダルを開く
  const handleAddClick = () => {
    setEditingProperty(null)
    setModalOpen(true)
  }

  // 編集モードでモーダルを開く
  const handleEditClick = (property) => {
    setEditingProperty(property)
    setModalOpen(true)
  }

  // 削除確認ダイアログを経て物件を削除
  const handleDelete = async (id) => {
    if (!window.confirm('この物件を削除しますか？')) return
    const result = await deleteProperty(id)
    if (result.error) alert(result.error)
  }

  // 新規登録か更新かをeditingPropertyの有無で切り替え
  const handleSave = (formData) => {
    if (editingProperty) {
      return updateProperty(editingProperty.id, formData)
    }
    return addProperty(formData)
  }

  return (
    <div className="properties-wrapper">
      <header className="properties-header">
        <h1 className="header-title">物件一覧</h1>
        <div className="header-right">
          <span className="user-email">{user?.email}</span>
          <button onClick={handleSignOut} className="btn-logout">
            ログアウト
          </button>
        </div>
      </header>

      <main className="properties-main">
        <div className="properties-toolbar">
          <p className="properties-count">全 {properties.length} 件</p>
          <button onClick={handleAddClick} className="btn-add">
            ＋ 物件を登録
          </button>
        </div>

        {loading && <p className="status-message">読み込み中...</p>}
        {error && <p className="error-message">{error}</p>}

        {!loading && !error && properties.length === 0 && (
          <p className="status-message">
            物件が登録されていません。「物件を登録」から追加してください。
          </p>
        )}

        <div className="properties-grid">
          {properties.map((property) => (
            <div key={property.id} className="property-card">
              <h2 className="property-name">{property.name}</h2>
              <div className="property-details">
                <div className="property-detail">
                  <span className="detail-label">家賃</span>
                  <span className="detail-value rent">
                    {property.rent.toLocaleString()} 円 / 月
                  </span>
                </div>
                <div className="property-detail">
                  <span className="detail-label">エリア</span>
                  <span className="detail-value">{property.area}</span>
                </div>
                <div className="property-detail">
                  <span className="detail-label">間取り</span>
                  <span className="detail-value">{property.layout}</span>
                </div>
              </div>
              <div className="card-actions">
                <button
                  className="btn-edit"
                  onClick={() => handleEditClick(property)}
                >
                  編集
                </button>
                <button
                  className="btn-delete"
                  onClick={() => handleDelete(property.id)}
                >
                  削除
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {modalOpen && (
        <PropertyModal
          property={editingProperty}
          onSave={handleSave}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  )
}
