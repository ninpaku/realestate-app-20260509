import { useEffect, useState } from 'react'

// 物件の新規登録・編集に使用するモーダルフォーム
// property が null のとき：新規登録モード
// property が渡されたとき：編集モード
export function PropertyModal({ property, onSave, onClose }) {
  const [form, setForm] = useState({ name: '', rent: '', area: '', layout: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // 編集モードのとき、既存の物件データをフォームにセット
  useEffect(() => {
    if (property) {
      setForm({
        name: property.name,
        rent: property.rent,
        area: property.area,
        layout: property.layout,
      })
    }
  }, [property])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const rentNum = Number(form.rent)
    if (!rentNum || rentNum <= 0) {
      return setError('家賃は1以上の数値を入力してください')
    }

    setLoading(true)
    const result = await onSave({
      name: form.name,
      rent: rentNum,
      area: form.area,
      layout: form.layout,
    })

    if (result?.error) {
      setError(result.error)
      setLoading(false)
      return
    }

    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      {/* クリックイベントの親への伝播を止めてモーダル内クリックで閉じないようにする */}
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {property ? '物件を編集' : '物件を登録'}
          </h2>
          <button className="modal-close" onClick={onClose} aria-label="閉じる">
            ✕
          </button>
        </div>

        {error && <p className="error-message">{error}</p>}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="name">物件名</label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="例：サンシャインマンション 301号室"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="rent">家賃（円）</label>
            <input
              id="rent"
              name="rent"
              type="number"
              value={form.rent}
              onChange={handleChange}
              placeholder="例：80000"
              min="1"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="area">エリア</label>
            <input
              id="area"
              name="area"
              type="text"
              value={form.area}
              onChange={handleChange}
              placeholder="例：東京都新宿区"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="layout">間取り</label>
            <input
              id="layout"
              name="layout"
              type="text"
              value={form.layout}
              onChange={handleChange}
              placeholder="例：1LDK"
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              キャンセル
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? '保存中...' : '保存する'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
