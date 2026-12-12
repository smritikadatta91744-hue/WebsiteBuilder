import axios from 'axios'
import React from 'react'
import { useEffect } from 'react'
import { serverUrl } from '../App'
import { useDispatch } from 'react-redux'
import { setAuthLoading, setUserData } from '../redux/userSlice'

function useGetCurrentUser() {
    const dispatch=useDispatch()
    useEffect(() => {
        const getCurrentUser = async () => {
            try {
              const result=await axios.get(`${serverUrl}/api/user/me`,{withCredentials:true})
              dispatch(setUserData(result.data))
            } catch (error) {
              dispatch(setUserData(null))
              console.log(error)
            } finally {
              dispatch(setAuthLoading(false))
            }
        }
        getCurrentUser()
    }, [dispatch])
}

export default useGetCurrentUser
