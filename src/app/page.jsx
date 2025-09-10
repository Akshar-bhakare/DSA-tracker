'use client'
import { useState } from 'react'
import DSATracker from '../components/DSATracker'

export default function Home() {
  return (
    <main className="container mx-auto p-4">
      <DSATracker />
    </main>
  )
}