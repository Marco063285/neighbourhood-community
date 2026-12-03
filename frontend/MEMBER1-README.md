# MEMBER 1 – USER AND RESIDENT MANAGEMENT

## Project Title

Design and Implementation of a Neighbourhood Community Web Application.

## 1. Introduction

This module focuses on the frontend implementation of User and Resident Management for the Neighbourhood Community Web Application.

Its main purpose is to provide residents, administrators and community leaders with user-friendly interfaces for registration, login, profile management and account administration.

## 2. Technologies Used

The following frontend technologies were used:

- HTML5 – Structure of web pages.
- CSS3 – Styling and page layouts.
- JavaScript – Frontend functionality and form validation.

## 3. Functionalities Implemented

### A. User Authentication Interfaces

- User registration page.
- User login page.
- Forgot password interface.
- Reset password interface.
- Password visibility functionality.
- Basic form validation.

### B. Resident Management

- Resident profile page.
- Edit resident profile.
- Profile picture upload and preview.
- Display of resident information.
- Management of residential information.

### C. Account Management

- Account settings interface.
- Password management interface.
- Logout functionality.

### D. User Role Interfaces

The frontend includes separate dashboard interfaces for:

- Administrator.
- Resident.
- Community Leader.

## 4. Folder Structure

```text
frontend/
│
├── auth/
│   ├── login.html
│   ├── register.html
│   ├── forgot-password.html
│   ├── reset-password.html
│   ├── auth.css
│   ├── auth.js
│   └── README.md
│
├── residents/
│   ├── profile.html
│   ├── edit-profile.html
│   ├── account-settings.html
│   ├── resident-dashboard.html
│   ├── admin-dashboard.html
│   ├── leader-dashboard.html
│   ├── profile.css
│   └── profile.js
│
└── MEMBER1-README.md
```

## 5. Frontend Functionality

JavaScript is used to implement frontend interactions and form validation.

Browser localStorage is used for demonstration purposes, including resident profile information storage.

The profile management interface also supports profile picture upload and preview.

## 6. Backend Integration

The frontend is designed to communicate with the backend services developed by the other team members.

The following responsibilities are left for backend integration:

- Actual user authentication.
- Secure password storage and verification.
- Resident registration and database storage.
- User role assignment and authorization.
- Account management.
- Communication with the PostgreSQL database.
- API integration.

## 7. Conclusion

The Member 1 frontend contribution provides the user interfaces required for authentication and resident management.

It establishes the foundation for integrating user and resident functionalities with the backend services of the Neighbourhood Community Web Application.