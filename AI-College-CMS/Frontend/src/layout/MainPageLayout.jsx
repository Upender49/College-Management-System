import { Outlet } from "react-router-dom";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import '../index.css';

export function MainPageLayout() {
  return (
    <>
      <div>
        <Header/>
        <Outlet/>
        <Footer/>
      </div>
    </>
  )
}