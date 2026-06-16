import { createContext, useContext, useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../firebase/config'

const AuthContext = createContext(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [userRole, setUserRole] = useState(null)
  const [loading, setLoading] = useState(true)

  // Citizen sign up. Every new account defaults to the 'citizen' role.
  async function signup(name, email, password) {
    const credential = await createUserWithEmailAndPassword(auth, email, password)
    
    // Set display name in Firebase Auth
    await updateProfile(credential.user, { displayName: name })
    
    // Create user document in Firestore
    await setDoc(doc(db, 'users', credential.user.uid), {
      name,
      email,
      role: 'citizen',
      createdAt: serverTimestamp(),
    })
    
    return credential.user
  }

  // Admin sign up. Creates an admin account.
  async function signupAdmin(name, email, password) {
    const credential = await createUserWithEmailAndPassword(auth, email, password)
    
    // Set display name in Firebase Auth
    await updateProfile(credential.user, { displayName: name })
    
    // Create user document in Firestore with 'admin' role
    await setDoc(doc(db, 'users', credential.user.uid), {
      name,
      email,
      role: 'admin',
      createdAt: serverTimestamp(),
    })
    
    return credential.user
  }

  async function login(email, password) {
    const credential = await signInWithEmailAndPassword(auth, email, password)
    return credential.user
  }

  function logout() {
    return signOut(auth)
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user)
      if (user) {
        const snap = await getDoc(doc(db, 'users', user.uid))
        setUserRole(snap.exists() ? snap.data().role : 'citizen')
      } else {
        setUserRole(null)
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])

  const value = { currentUser, userRole, loading, signup, signupAdmin, login, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
