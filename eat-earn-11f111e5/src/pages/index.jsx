import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import MealPlans from "./MealPlans";

import Wallet from "./Wallet";

import Referrals from "./Referrals";

import Admin from "./Admin";

import MySubscriptions from "./MySubscriptions";

import DriverDashboard from "./DriverDashboard";

import KitchenDashboard from "./KitchenDashboard";

import TestingGuide from "./TestingGuide";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    MealPlans: MealPlans,
    
    Wallet: Wallet,
    
    Referrals: Referrals,
    
    Admin: Admin,
    
    MySubscriptions: MySubscriptions,
    
    DriverDashboard: DriverDashboard,
    
    KitchenDashboard: KitchenDashboard,
    
    TestingGuide: TestingGuide,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Dashboard />} />
                
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/MealPlans" element={<MealPlans />} />
                
                <Route path="/Wallet" element={<Wallet />} />
                
                <Route path="/Referrals" element={<Referrals />} />
                
                <Route path="/Admin" element={<Admin />} />
                
                <Route path="/MySubscriptions" element={<MySubscriptions />} />
                
                <Route path="/DriverDashboard" element={<DriverDashboard />} />
                
                <Route path="/KitchenDashboard" element={<KitchenDashboard />} />
                
                <Route path="/TestingGuide" element={<TestingGuide />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}