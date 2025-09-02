# Fasalam Marketplace

A modern agricultural marketplace website built with React and Tailwind CSS.

## Features

### 🚀 **Authentication System**
- **Phone-based Login**: Indian users can login using their phone number
- **OTP Verification**: Secure 4-digit OTP verification
- **User Profile Management**: View and manage user information
- **Logout Functionality**: Secure logout with session cleanup

### 🎨 **Modern UI/UX**
- **Responsive Design**: Works perfectly on all devices
- **Beautiful Animations**: Smooth transitions and hover effects
- **Professional Layout**: Clean, marketplace-focused design
- **Accessibility**: Keyboard navigation and screen reader support

### 🛍️ **Marketplace Features**
- **Product Catalog**: Browse through various agricultural products
- **Category Filtering**: Filter products by category
- **Search Functionality**: Search products and categories
- **Enquiry System**: Generate enquiries for products
- **User Data Integration**: Pre-fill forms with user information

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fasalam-marketplace
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## 🔐 Authentication Usage

### Development Mode
The system currently runs in development mode with mock data:

1. **Login Flow**:
   - Click "Login" button in the navbar
   - Enter any 10-digit phone number (e.g., `9876543210`)
   - Click "Send OTP"
   - Use the displayed OTP (e.g., `9504`) for verification
   - Click "Verify & Login"

2. **Mock User Data**:
   - **Name**: सजल चंदैया
   - **Username**: SajalGupta
   - **Email**: sajal@rahsailinfotech.co.in
   - **Role**: admin
   - **Farmer Type**: fpo

### Production Setup
To use real APIs, update the following files:

1. **Update API endpoints** in `src/services/login.js`:
   ```javascript
   const API_BASE_URL = 'your-actual-api-base-url';
   
   // Replace mock calls with real API calls
   const response = await sendOtp({ phoneNumber });
   const response = await verifyOtp({ otp });
   ```

2. **Remove mock data** in `src/contexts/AuthContext.jsx`:
   ```javascript
   // Replace mock calls with real API calls
   const response = await sendOtp({ phoneNumber });
   const response = await verifyOtp({ otp });
   ```

## 🏗️ Project Structure

```
src/
├── components/          # React components
│   ├── Banner.jsx      # Hero banner component
│   ├── CommodityCard.jsx # Product card component
│   ├── EnquiryModal.jsx # Product enquiry modal
│   ├── Footer.jsx      # Footer component
│   ├── LoginModal.jsx  # Authentication modal
│   ├── Navbar.jsx      # Navigation component
│   └── UserProfile.jsx # User profile dropdown
├── contexts/           # React contexts
│   └── AuthContext.jsx # Authentication context
├── data/              # Static data
│   └── commodities.js # Product data
├── helpers/           # Utility functions
│   └── pincode.js    # Pincode API helper
├── services/          # API services
│   └── login.js      # Authentication service
├── App.jsx           # Main app component
└── Home.jsx          # Home page component
```

## 🎨 Customization

### Colors
The primary color scheme uses green tones. To customize:

1. **Update Tailwind config** in `tailwind.config.js`
2. **Modify CSS variables** in `src/index.css`
3. **Update component classes** throughout the codebase

### Styling
- **Tailwind CSS**: Utility-first CSS framework
- **Responsive Design**: Mobile-first approach
- **Custom Components**: Reusable, styled components

## 📱 Responsive Design

The website is fully responsive with breakpoints:
- **Mobile**: `< 768px`
- **Tablet**: `768px - 1024px`
- **Desktop**: `> 1024px`

## 🔧 Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Style
- **ESLint**: Code quality and consistency
- **Prettier**: Code formatting
- **JavaScript**: Modern ES6+ syntax

## 🌟 Key Features

### Authentication
- ✅ Phone number validation (Indian format)
- ✅ OTP generation and verification
- ✅ User session management
- ✅ Secure logout
- ✅ User profile display

### User Experience
- ✅ Pre-filled forms for logged-in users
- ✅ Real-time form validation
- ✅ Loading states and error handling
- ✅ Success notifications
- ✅ Mobile-responsive design

### Security
- ✅ Token-based authentication
- ✅ Local storage encryption
- ✅ Session management
- ✅ Secure API communication

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel/Netlify
1. Connect your repository
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Deploy!

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- **Email**: rashailagro@gmail.com
- **Phone**: +91 83495 03619
- **Website**: https://rashailagro.in

---

**Built with ❤️ by Rashail Agro Team**
