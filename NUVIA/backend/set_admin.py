from sqlalchemy import text
from app.database import engine

email = "test@gmail.com"  # Замени на email своего аккаунта

with engine.begin() as connection:
    result = connection.execute(
        text("""
            UPDATE users
            SET role = 'admin'
            WHERE email = :email
        """),
        {"email": email}
    )

    if result.rowcount == 1:
        print(f"Успешно! {email} теперь admin.")
    else:
        print("Пользователь не найден. Проверь email.")