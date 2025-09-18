'use client';

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {

  const router = useRouter();

  // form states

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');

  // UI state

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  //submit 

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('')

    if (!email || !password || !name) {
      setError('Please enter your name, email, and password');;
      return;
    }

    setLoading(true)

    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', {
        email,
        password,
        name
      })

      router.push('/dashboard');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Network error - try again');
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex justify-center items-center flex-col h-screen w-full bg-gray-100">
      <h1 className="text-2xl font-bold p-3">Create your Account</h1>
      <p className="text-sm text-gray-500 p-2">Join us to get started</p>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white px-8 py-6 rounded-xl shadow-xl">

        <label className="text-sm text-gray-600 mb-10 block">
          <span>Full Name</span>
          <input type="text" placeholder="Enter your name" className=" shadow-sm  w-full caret-[dodgerblue] px-3 py-2 outline-0 mt-1 border-b-1 border-gray-200"
            value={name}
            onChange={(e) => setName(e.target.value)} />
        </label>

        <label className="text-sm text-gray-600 mb-10 block">
          <span>Email Address</span>
          <input type="email" placeholder="you@example.com" className=" shadow-sm  w-full caret-[dodgerblue] px-3 py-2 outline-0 mt-1 border-b-1 border-gray-200"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)} />
        </label>

        <label className="text-sm text-gray-600 mb-10 block">
          <span>Password</span>
          <input type="password" placeholder="Create a password" className=" shadow-sm  w-full caret-[dodgerblue] px-3 py-2 outline-0 mt-1 border-b-1 border-gray-200" required
            value={password} onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        <button
          type="submit"
          className="w-full mb-10 bg-black hover:bg-[#c4c4c4] hover:text-black hover:shadow-xl p-2 rounded-lg text-white cursor-pointer  transition-colors duration-300"
        >
          {loading ? 'Creating account' : 'Create account'}
        </button>


        {error && <div className="mb-4 text-red-600">{error}</div>}

        <p className="text-sm text-center">Already have an acount? <Link href={"./login"} className="text-gray-500 hover:text-gray-600 transition-all">Sign in</Link></p>

      </form>
    </div>
  )

}