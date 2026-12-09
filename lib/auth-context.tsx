// lib/auth-context.tsx
"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { useRouter } from "next/navigation"

type User = {
  id: string
  name: string
  email: string
  role: "ADMIN" | "DOCTOR" | "RECEPTIONIST" // Updated roles to match Prisma
}

type AuthContextType = {
  user: User | null
  login: (userData: User) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true) // Added loading state
  const router = useRouter()

  useEffect(() => {
    // 1. On load, check if we saved a user in the browser previously
    const storedUser = localStorage.getItem("health_core_user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false) // Finished checking
  }, [])

  const login = (userData: User) => {
    setUser(userData)
    // 2. Save the user to the browser when they log in
    localStorage.setItem("health_core_user", JSON.stringify(userData))
  }

  const logout = () => {
    setUser(null)
    // 3. Clear the browser storage when they log out
    localStorage.removeItem("health_core_user")
    router.push("/login")
  }

  // Prevent rendering the app until we've checked local storage
  if (loading) return null 

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}