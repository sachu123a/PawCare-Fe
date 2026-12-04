import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

import theme from './theme/theme';
import AdminLayout from './layouts/AdminLayout';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Animals from './pages/Animals';
import AddAnimal from './pages/AddAnimal';
import AnimalDetails from './pages/AnimalDetails';
import EditAnimal from './pages/EditAnimal';
import Adopters from './pages/Adopters';
import AdoptionRequests from './pages/AdoptionRequests';

import NotFound from './pages/NotFound';

export default function App() {
  return (
    
     
      <BrowserRouter>
        <Routes>
         
          <Route path="/login" element={<Login />} />

         
        <Route path="/" element={<Navigate to="/login" replace />} />

         
          <Route element={<AdminLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            
        
            <Route path="/animals" element={<Animals />} />
            <Route path="/animals/add" element={<AddAnimal />} />
            <Route path="/animals/edit/:id" element={<EditAnimal />} />
            <Route path="/animals/:id" element={<AnimalDetails />} />

           
         <Route path="/adopters" element={<Adopters />} />
<Route path="/adoption-requests" element={<AdoptionRequests />} />

           
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
   
  );
}
