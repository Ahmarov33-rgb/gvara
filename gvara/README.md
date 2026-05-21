# 🛡️ GVARA Messenger

Современный премиальный мессенджер с тёмным интерфейсом, real-time общением и адаптивным дизайном.

## 📁 Структура проекта

```
gvara/
├── server/                      # Node.js + Express + Socket.IO
│   ├── index.js                 # Главный файл сервера
│   ├── .env                     # Конфигурация
│   ├── package.json
│   ├── db/
│   │   ├── init.js              # Инициализация SQLite
│   │   └── gvara.db             # База данных (создастся автоматически)
│   ├── routes/
│   │   ├── auth.js              # Регистрация / вход
│   │   ├── users.js             # Профиль и пользователи
│   │   └── messages.js          # Сообщения
│   ├── middleware/
│   │   └── auth.js              # JWT авторизация
│   └── uploads/                 # Аватары и фото (создастся автоматически)
│
└── client/                      # React + Vite
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── styles/
        │   └── global.css       # Все стили
        ├── context/
        │   ├── AuthContext.jsx  # Авторизация
        │   └── SocketContext.jsx # Socket.IO
        ├── components/
        │   ├── Logo.jsx
        │   ├── Avatar.jsx
        │   ├── Sidebar.jsx
        │   └── ChatWindow.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── ChatPage.jsx
            └── ProfilePage.jsx
```

---

## 🚀 Запуск в VS Code

### 1. Требования
- Node.js 18+ (скачать: https://nodejs.org)
- VS Code (скачать: https://code.visualstudio.com)

### 2. Открой проект в VS Code
```bash
cd gvara
code .
```

### 3. Запусти **сервер** (терминал 1)

В VS Code открой терминал: `Terminal → New Terminal`, потом:

```bash
cd server
npm install
npm start
```

Должно появиться:
```
🟢 GVARA → http://localhost:3001
```

> ⚠️ Если ошибка с `better-sqlite3` — выполни `npm install better-sqlite3 --build-from-source`

### 4. Запусти **клиент** (терминал 2)

Открой второй терминал в VS Code (значок `+`):

```bash
cd client
npm install
npm run dev
```

Должно появиться:
```
VITE ready in xxx ms
➜  Local: http://localhost:5173/
```

### 5. Открой в браузере

Перейди на **http://localhost:5173**

Зарегистрируй несколько аккаунтов, чтобы проверить общение в реальном времени (можно открыть в обычном окне + в режиме инкогнито).

---

## ✨ Что реализовано

- ✅ Регистрация / вход с JWT токенами
- ✅ Профиль пользователя с загрузкой аватара
- ✅ Список всех пользователей и поиск
- ✅ Личные сообщения в реальном времени через Socket.IO
- ✅ Отправка фото (до 10 МБ)
- ✅ Онлайн-статус и "был(а) недавно"
- ✅ Индикатор печатания
- ✅ Двойные галочки прочтения
- ✅ Группировка сообщений по дате
- ✅ Адаптивный дизайн (телефон / ПК)
- ✅ Премиальный тёмный UI в фирменных цветах

---

## 🎨 Дизайн

| Цвет           | Применение                |
|----------------|---------------------------|
| `#0D1117`      | Основной фон              |
| `#161B22`      | Поверхности (sidebar, header) |
| `#00E676`      | Акцент (зелёный)          |
| `#00C2FF`      | Акцент (голубой)          |
| `#F5F5F5`      | Основной текст            |

Логотип — буква **G** в форме щита с градиентом GVARA.

---

## ⚙️ Настройка

Файл `server/.env`:
```env
PORT=3001
JWT_SECRET=замени_на_свой_секретный_ключ
CLIENT_URL=http://localhost:5173
DB_PATH=./db/gvara.db
UPLOADS_DIR=./uploads
```

> ⚠️ Для продакшна обязательно поменяй `JWT_SECRET` на длинный случайный ключ!

---

## 🛠️ Полезные команды

**Сброс базы данных:**
```bash
rm server/db/gvara.db
# При следующем запуске создастся пустая
```

**Очистка загрузок:**
```bash
rm -rf server/uploads/*
```

**Production билд клиента:**
```bash
cd client && npm run build
# Папка dist/ — статика для деплоя
```

---

## 📝 Что НЕ добавлено (по ТЗ)

Это MVP — стабильная первая версия. Не реализовано:
- ❌ Звонки (аудио/видео)
- ❌ Каналы
- ❌ Группы
- ❌ NFT
- ❌ Премиум функции

Эти возможности можно добавлять в будущих версиях.

---

**GVARA Messenger** — защищённое общение нового поколения 🛡️
