import { Outlet } from "react-router-dom"
import { getAccountAPI } from "./services/api.me.service"
import { useContext, useEffect } from "react"
import { Spin } from "antd"
import { AuthContext } from "./components/context/auth.context"
import Header from "./components/layout/header"
import Footer from "./components/layout/footer"

const App = () => {
  const { setUser, isAppLoading, setIsAppLoading } = useContext(AuthContext);

  useEffect(() => {
    const fetchUserInfo = async () => {
      // No token: nothing to check, the private routes will send the user to /login
      if (localStorage.getItem('access_token')) {
        const res = await getAccountAPI();
        if (res.data?.user) {
          setUser(res.data.user);
        }
      }
      setIsAppLoading(false);
    }
    fetchUserInfo();
  }, [])

  if (isAppLoading) {
    return (
      <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}>
        <Spin />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[var(--bg-app)]">
      <Header />
      <div className="flex flex-col flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}

export default App
