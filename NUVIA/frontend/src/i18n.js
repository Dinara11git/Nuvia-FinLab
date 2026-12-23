import { reactive } from 'vue'
export const locale = reactive({ value: localStorage.getItem('nuvia_lang') || 'ru' })
const messages = {
ru: {
  dashboard:'Обзор', transactions:'Операции', budget:'Бюджет', goals:'Цели', settings:'Настройки', logout:'Выйти',
  welcome:'Твой финансовый обзор', subtitle:'Спокойный контроль над деньгами начинается с ясности.',
  income:'Доходы', expenses:'Расходы', balance:'Остаток', savings:'Доля остатка',
  recent:'Последние операции', allTransactions:'Все операции', goalsProgress:'Твои цели',
  addTransaction:'Добавить операцию', addGoal:'Добавить цель', amount:'Сумма', category:'Категория',
  description:'Описание', date:'Дата', type:'Тип', incomeType:'Доход', expenseType:'Расход',
  save:'Сохранить', cancel:'Отмена', delete:'Удалить', edit:'Изменить', title:'Название',
  target:'Целевая сумма', saved:'Уже накоплено', targetDate:'Желаемый срок', monthly:'В месяц',
  login:'Войти', register:'Создать аккаунт', name:'Имя', email:'Email', password:'Пароль',
  noData:'Пока нет данных. Добавь первую операцию.', noGoals:'Создай первую финансовую цель.',
  budgetTitle:'Расходы по категориям', totalExpenses:'Расходы за месяц',
  adviceTitle:'Подсказки NUVIA', adviceEmpty:'Добавь операции, чтобы получить персональные подсказки.',
  authHint:'Твои финансовые данные хранятся отдельно в твоём аккаунте.',
  currency:'Валюта', profile:'Профиль', goalHint:'План накоплений рассчитывается равномерно до выбранной даты.',
  invalid:'Проверь введённые данные.', loading:'Загрузка…'
},
en: {
  dashboard:'Overview', transactions:'Transactions', budget:'Budget', goals:'Goals', settings:'Settings', logout:'Log out',
  welcome:'Your financial overview', subtitle:'Calm control over money starts with clarity.',
  income:'Income', expenses:'Expenses', balance:'Remaining', savings:'Remaining rate',
  recent:'Recent transactions', allTransactions:'All transactions', goalsProgress:'Your goals',
  addTransaction:'Add transaction', addGoal:'Add goal', amount:'Amount', category:'Category',
  description:'Description', date:'Date', type:'Type', incomeType:'Income', expenseType:'Expense',
  save:'Save', cancel:'Cancel', delete:'Delete', edit:'Edit', title:'Title',
  target:'Target amount', saved:'Already saved', targetDate:'Target date', monthly:'Per month',
  login:'Log in', register:'Create account', name:'Name', email:'Email', password:'Password',
  noData:'No data yet. Add your first transaction.', noGoals:'Create your first financial goal.',
  budgetTitle:'Spending by category', totalExpenses:'Monthly expenses',
  adviceTitle:'NUVIA insights', adviceEmpty:'Add transactions to receive helpful insights.',
  authHint:'Your financial data is stored separately in your account.',
  currency:'Currency', profile:'Profile', goalHint:'The savings plan is spread evenly until your target date.',
  invalid:'Please check the entered details.', loading:'Loading…'
},
kk: {
  dashboard:'Шолу', transactions:'Операциялар', budget:'Бюджет', goals:'Мақсаттар', settings:'Баптаулар', logout:'Шығу',
  welcome:'Қаржылық шолуың', subtitle:'Ақшаны саналы басқару айқындықтан басталады.',
  income:'Кіріс', expenses:'Шығыс', balance:'Қалған сома', savings:'Қалған үлесі',
  recent:'Соңғы операциялар', allTransactions:'Барлық операциялар', goalsProgress:'Мақсаттарың',
  addTransaction:'Операция қосу', addGoal:'Мақсат қосу', amount:'Сома', category:'Санат',
  description:'Сипаттама', date:'Күні', type:'Түрі', incomeType:'Кіріс', expenseType:'Шығыс',
  save:'Сақтау', cancel:'Болдырмау', delete:'Жою', edit:'Өзгерту', title:'Атауы',
  target:'Мақсат сомасы', saved:'Жиналғаны', targetDate:'Мерзімі', monthly:'Айына',
  login:'Кіру', register:'Тіркелу', name:'Аты', email:'Email', password:'Құпиясөз',
  noData:'Әзірге дерек жоқ. Алғашқы операцияны қос.', noGoals:'Алғашқы қаржылық мақсатыңды құр.',
  budgetTitle:'Санаттар бойынша шығындар', totalExpenses:'Айлық шығындар',
  adviceTitle:'NUVIA кеңестері', adviceEmpty:'Жеке кеңестер алу үшін операциялар қос.',
  authHint:'Қаржылық деректерің аккаунтыңда бөлек сақталады.',
  currency:'Валюта', profile:'Профиль', goalHint:'Жинақ жоспары таңдалған күнге дейін біркелкі есептеледі.',
  invalid:'Енгізілген деректерді тексер.', loading:'Жүктелуде…'
}}
export function t(key) { return messages[locale.value]?.[key] || messages.ru[key] || key }
export function setLocale(value) { locale.value = value; localStorage.setItem('nuvia_lang', value) }
