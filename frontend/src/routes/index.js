import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import Signup from "../pages/signUp";
import Login from "../pages/login";
import Feed from "../pages/feed";

export default function MainRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route exact path="/" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/feed" element={<Feed />} />
            </Routes>
        </BrowserRouter>
    );
}