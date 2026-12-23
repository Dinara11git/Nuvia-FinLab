from sqlalchemy import inspect, text
from app.database import engine

print("Подключение к базе:", engine.url.database)

inspector = inspect(engine)
tables = inspector.get_table_names()

print("Таблицы в базе:", tables)

if "users" not in tables:
    print("ОШИБКА: таблица users не найдена.")
    print("Проверь настройки подключения в app/database.py.")
else:
    columns = [
        column["name"]
        for column in inspector.get_columns("users")
    ]

    print("Колонки users:", columns)

    if "role" in columns:
        print("Колонка role уже существует.")
    else:
        with engine.begin() as connection:
            connection.execute(
                text("""
                    ALTER TABLE users
                    ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'user'
                """)
            )

        print("УСПЕХ: колонка role добавлена.")