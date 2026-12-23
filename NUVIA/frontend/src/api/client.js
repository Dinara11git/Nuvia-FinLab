import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Добавляем JWT-токен к каждому запросу
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('nuvia_token')

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  error => Promise.reject(error)
)

// Централизованная обработка ошибок API
api.interceptors.response.use(
  response => response,
  error => {
    const status = error.response?.status
    const serverMessage = error.response?.data?.detail

    if (!error.response) {
      error.userMessage = 'Не удалось подключиться к серверу. Проверьте интернет-соединение.'
    } else {
      switch (status) {
        case 400:
          error.userMessage = serverMessage || 'Некорректный запрос.'
          break

        case 401:
          error.userMessage = serverMessage || 'Необходимо войти в аккаунт.'
          break

        case 403:
          error.userMessage = serverMessage || 'У вас недостаточно прав для этого действия.'
          break

        case 404:
          error.userMessage = serverMessage || 'Запрашиваемые данные не найдены.'
          break

        case 409:
          error.userMessage = serverMessage || 'Такая запись уже существует.'
          break

        case 422:
          if (Array.isArray(serverMessage)) {
            error.userMessage = serverMessage
              .map(item => item.msg)
              .join(', ')
          } else {
            error.userMessage = serverMessage || 'Проверьте правильность введённых данных.'
          }
          break

        case 500:
          error.userMessage = 'Внутренняя ошибка сервера. Попробуйте позже.'
          break

        default:
          error.userMessage = serverMessage || 'Произошла ошибка. Попробуйте ещё раз.'
      }
    }

    console.error('NUVIA API Error:', {
      status,
      message: error.userMessage,
      url: error.config?.url
    })

    return Promise.reject(error)
  }
)

export default api