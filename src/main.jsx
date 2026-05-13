import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Auth0Provider } from '@auth0/auth0-react'


createRoot(document.getElementById('root')).render(
  <Auth0Provider
      domain="dev-7up2bzejpyjhgks8.us.auth0.com"
      clientId="TVqzAAZUCNiYDueRMV8ugs9PbbcvSYYA"
      authorizationParams={{
        audience: "https://dev-7up2bzejpyjhgks8.us.auth0.com/api/v2/",
        redirect_uri: window.location.origin
      }}
    >
    <App />
  </Auth0Provider>,
)