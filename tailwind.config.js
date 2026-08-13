/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                brand: {
                    blue: '#0F52BA',
                    darkBlue: '#0A2540',
                    green: '#10B981',
                    accent: '#38BDF8',
                    lightBg: '#F8FAFC',
                    gold: '#F59E0B'
                }
            }
        },
    },
    plugins: [],
}