// src/context/ThemeContext.tsx

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface ThemeContextType {
  theme: string;
  changeTheme: () => string;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

// تابع کمکی برای تشخیص تم اولیه بدون ایجاد پرش در لود صفحه
const getInitialTheme = (): string => {
  if (typeof window === "undefined") return "light";

  const storedTheme = localStorage.getItem("theme");
  if (storedTheme === "dark" || storedTheme === "light") {
    return storedTheme;
  }

  // اگر کاربر قبلاً تمی ذخیره نکرده بود، تم پیش‌فرض سیستم‌عامل را ست کن
  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return systemPrefersDark ? "dark" : "light";
};

function ThemeProvider({ children }: ThemeProviderProps) {
  // مقداردهی اولیه استیت مستقیماً از تابع کمکی خوانده می‌شود تا باگ پرش لایت به دارک کاملاً حل شود
  const [theme, setTheme] = useState<string>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    // تمیزکاری لایه‌های قبلی برای اطمینان از عدم تداخل کلاس‌ها
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    
    // هماهنگی همزمان با بدنه برای استایلهای احتمالی body
    document.body.classList.remove("light", "dark");
    document.body.classList.add(theme);
  }, [theme]);

  function changeTheme() {
    const changedTheme = theme === "dark" ? "light" : "dark";
    setTheme(changedTheme);
    localStorage.setItem("theme", changedTheme);
    return changedTheme;
  }

  return (
    <ThemeContext.Provider value={{ theme, changeTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined)
    throw new Error("this is out of the ThemeProvider!");

  return context;
}

export { ThemeProvider, useTheme };