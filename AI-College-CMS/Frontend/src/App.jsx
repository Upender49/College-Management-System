import { Login } from "./pages/Login";
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import { LoginOtp } from "./pages/LoginOtp";
import { Colleges } from "./pages/Colleges";
import { AboutUs } from "./pages/Aboutus";
import { Register } from "./pages/Register";
import { ContactUs } from "./pages/ContactUs";
import { Services } from "./pages/Services";
import { Home } from "./pages/Home";
import { MainPageLayout } from "./layout/MainPageLayout";
function App() {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <MainPageLayout />,
      children: [
        {
          path: '/',
          element: <Home />
        },
        {
          path: '/college',
          element: <Colleges />
        },
        {
          path: '/aboutus',
          element: <AboutUs />
        },
        {
          path: '/contactus',
          element: <ContactUs />
        },
        {
          path: '/services',
          element: <Services />
        },
      ],

    },
    {
      path: '/login/:name',
      element: <Login />
    },
    {
      path: '/login/otp/:name/:type/:id',
      element: <LoginOtp />
    },
    {
      path: "/register",
      element: <Register/>
    }
  ]);
  return (
    <>
      <RouterProvider router={router} />
    </>
  )
}

export default App
