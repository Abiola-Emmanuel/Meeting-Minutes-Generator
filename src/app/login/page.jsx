'use client'

import { useState } from "react"
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";


export default function LoginPage() {

  const router = useRouter()

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('')

    if (!email || !password) {
      setError('Please enter your email and password');
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password
      });

      router.push('/dashboard');
    } catch (err) {
      console.error(err);
      setError('Login failed')
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex justify-center items-center flex-col h-screen w-full bg-gray-100">

      <h1 className="text-3xl font-bold">Welcome Back</h1>
      <p className="text-gray-400 py-3">Sign in to your account</p>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white px-8 py-6 rounded-xl shadow-xl" >
        <label className="text-sm text-gray-600 mb-10 block">
          <span>Email Address</span><br />
          <input type="text" placeholder="you@example.com" className=" shadow-sm  w-full caret-[dodgerblue] px-3 py-2 outline-0 mt-1 border-b-1 border-gray-200"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <label className="text-sm text-gray-600 mb-10 block">
          <span>Password</span><br />
          <input type="password" placeholder="Enter your password" className=" shadow-sm  w-full caret-[dodgerblue] px-3 py-2 outline-0 mt-1 border-b-1 border-gray-200"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {error && <div className="mb-4 text-red-600 text-center">{error}</div>}
        <button
          type="submit"
          className="w-full mb-10 bg-black hover:bg-[#c4c4c4] hover:text-black hover:shadow-xl p-2 rounded-lg text-white cursor-pointer  transition-colors duration-300"
        >
          {loading ? 'Logging in' : 'Log in'}
        </button>


        <p className="text-sm text-center cursor-pointer">Don't have an account? <Link href={'/register'} className="text-gray-500 hover:text-gray-600 transition-all">Sign up</Link></p>
      </form>

    </div>
  )
}