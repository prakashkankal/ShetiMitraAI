import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import {
  fetchCurrentUser,
  beginUserContactChange,
  loginUser,
  logoutUser,
  resendRegistrationCode,
  registerUser,
  updateUserProfile,
  verifyRegistrationUser,
  verifyUserContactChange,
  resendUserContactChange,
} from '../services/authService.js'

const AuthContext = createContext({
  user: null,
  loading: true,
  isAuthenticated: false,
  login: async () => null,
  register: async () => null,
  verifyRegistration: async () => null,
  resendRegistrationCode: async () => null,
  updateProfile: async () => null,
  beginContactChange: async () => null,
  verifyContactChange: async () => null,
  resendContactChange: async () => null,
  logout: async () => {},
  refreshUser: async () => null,
})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    setLoading(true)
    try {
      const current = await fetchCurrentUser()
      setUser(current)
      return current
    } catch {
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const login = async (credentials) => {
    const loggedIn = await loginUser(credentials)
    setUser(loggedIn)
    return loggedIn
  }

  const register = async (payload) => {
    return registerUser(payload)
  }

  const verifyRegistration = async (payload) => {
    const created = await verifyRegistrationUser(payload)
    setUser(created)
    return created
  }

  const updateProfile = async (profile) => {
    const updated = await updateUserProfile(profile)
    setUser(updated)
    return updated
  }

  const beginContactChange = async (contact) => beginUserContactChange(contact)

  const verifyContactChange = async (payload) => {
    const updated = await verifyUserContactChange(payload)
    setUser(updated)
    return updated
  }

  const resendContactChange = async (challengeId) => resendUserContactChange(challengeId)

  const resendOtp = async (challengeId) => {
    return resendRegistrationCode(challengeId)
  }

  const logout = async () => {
    try {
      await logoutUser()
    } finally {
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        verifyRegistration,
        resendRegistrationCode: resendOtp,
        updateProfile,
        beginContactChange,
        verifyContactChange,
        resendContactChange,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
