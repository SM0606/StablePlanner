# StablePlanner 🐴

## Project Overview

StablePlanner is a horse riding scheduling and task management web application developed for the Secure Application Programming module at the National College of Ireland.

The purpose of this project is to demonstrate secure software development by implementing, testing and mitigating common security vulnerabilities.

## Features

- User registration and login
- Rider and administrator roles
- Add, edit and delete riding sessions
- Search riding sessions
- Mark riding sessions as completed
- Administrator management dashboard
- Security logging and monitoring

## Technologies Used

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- EJS
- SQLite
- Git and GitHub
- OWASP ZAP
- Playwright
- Google Lighthouse

## Security Features

- Parameterised SQL queries
- Password hashing using bcrypt
- Cross-site scripting (XSS) prevention
- Role-based access control
- CSRF protection
- Secure session management
- HTTP security headers using Helmet
- Login rate limiting
- Security event logging

## GitHub Branches

| Branch | Description |
|---|---|
| main | Initial application development |
| insecure | Application containing intentional security vulnerabilities |
| secure | Application containing security improvements and automated tests |

## Installation

1. Clone the repository.
2. Switch to the secure branch.
3. Install the required dependencies using `npm install`.
4. Start the application using `node app.js`.
5. Open `http://127.0.0.1:3000/register` to create a rider account.

## Testing

The application was tested using:

- OWASP ZAP passive and active scanning
- Manual security vulnerability testing
- Playwright automated testing
- Google Lighthouse
- Manual non-functional testing

All seven Playwright automated tests passed in Chromium.

## Security Testing Results

| OWASP ZAP Risk Level | Insecure Version | Secure Version |
|---|---:|---:|
| High | 1 | 0 |
| Medium | 3 | 2 |
| Low | 3 | 0 |
| Informational | 4 | 4 |
| Total | 11 | 6 |

The number of distinct alert types decreased by approximately 45.5% following the implementation of security improvements.

## Disclaimer

This application was developed for educational purposes. The insecure branch contains intentional vulnerabilities and must not be deployed publicly.

The secure version was tested in a local development environment and is not intended for production use.