from sqlalchemy import inspect, text
from app.database import engine

inspector = inspect(engine)
tables = sorted(inspector.get_table_names())
print('tables:', tables)
print('courses columns:', [c['name'] for c in inspector.get_columns('courses')])

with engine.connect() as conn:
    for t in ['users', 'quizzes', 'questions', 'quiz_attempts', 'student_answers', 'courses']:
        if t in tables:
            print(t, conn.execute(text(f'SELECT COUNT(*) FROM {t}')).scalar())
        else:
            print(t, 'MISSING')

    # course_code uniqueness enforced at DB level?
    idx = [i for i in inspector.get_indexes('courses')]
    uq = [c for c in inspector.get_unique_constraints('courses')]
    print('unique constraints:', [(c['name'], c['column_names']) for c in uq])
    print('indexes:', [(i['name'], i['column_names'], i['unique']) for i in idx])