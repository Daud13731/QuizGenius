from app.database import SessionLocal, engine
from app.models import Base, User
from app.utils.auth import get_password_hash
from datetime import datetime

def seed_database():
    # Create tables
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        # Check if users already exist
        if db.query(User).filter(User.email == "teacher@quizgenius.com").first():
            print("Teacher already exists")
        else:
            teacher = User(
                email="teacher@quizgenius.com",
                full_name="Demo Teacher",
                hashed_password=get_password_hash("teacher123"),
                role="teacher",
                university="QuizGenius University",
                department="Computer Science",
                subject="Artificial Intelligence",
                created_at=datetime.utcnow()
            )
            db.add(teacher)
            print("Created teacher account: teacher@quizgenius.com / teacher123")

        if db.query(User).filter(User.email == "student@quizgenius.com").first():
            print("Student already exists")
        else:
            student = User(
                email="student@quizgenius.com",
                full_name="Demo Student",
                hashed_password=get_password_hash("student123"),
                role="student",
                university="QuizGenius University",
                roll_number="BSCS-001",
                batch="BSCS-6A",
                created_at=datetime.utcnow()
            )
            db.add(student)
            print("Created student account: student@quizgenius.com / student123")

        db.commit()
        print("Database seeded successfully!")
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
