const DB_KEY = 'dsa-tracker-data'

export const database = {
  load() {
    if (typeof window === 'undefined') return null
    try {
      const data = localStorage.getItem(DB_KEY)
      return data ? JSON.parse(data) : null
    } catch (error) {
      console.error('Failed to load data:', error)
      return null
    }
  },

  save(data) {
    if (typeof window === 'undefined') return false
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(data))
      return true
    } catch (error) {
      console.error('Failed to save data:', error)
      return false
    }
  },

  clear() {
    if (typeof window === 'undefined') return false
    try {
      localStorage.removeItem(DB_KEY)
      return true
    } catch (error) {
      console.error('Failed to clear data:', error)
      return false
    }
  }
}