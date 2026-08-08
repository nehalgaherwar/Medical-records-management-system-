"""SQLAlchemy model blueprint for SQLite development and PostgreSQL migration."""
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from datetime import datetime

class Base(DeclarativeBase): pass
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True); email = Column(String(255), unique=True, nullable=False); password_hash = Column(String(255), nullable=False); role = Column(String(20), nullable=False); created_at = Column(DateTime, default=datetime.utcnow)
class Patient(Base):
    __tablename__ = "patients"
    id = Column(Integer, primary_key=True); user_id = Column(ForeignKey("users.id"), nullable=False); full_name = Column(String(160), nullable=False); date_of_birth = Column(String(20)); blood_group = Column(String(5))
class Doctor(Base):
    __tablename__ = "doctors"
    id = Column(Integer, primary_key=True); user_id = Column(ForeignKey("users.id"), nullable=False); full_name = Column(String(160), nullable=False); specialty = Column(String(120))
class Appointment(Base):
    __tablename__ = "appointments"
    id = Column(Integer, primary_key=True); patient_id = Column(ForeignKey("patients.id")); doctor_id = Column(ForeignKey("doctors.id")); scheduled_at = Column(DateTime); status = Column(String(30), default="scheduled")
class MedicalRecord(Base):
    __tablename__ = "medical_records"
    id = Column(Integer, primary_key=True); patient_id = Column(ForeignKey("patients.id")); title = Column(String(180)); notes = Column(Text); recorded_at = Column(DateTime, default=datetime.utcnow)
class Reminder(Base):
    __tablename__ = "reminders"
    id = Column(Integer, primary_key=True); patient_id = Column(ForeignKey("patients.id")); title = Column(String(180)); due_at = Column(DateTime); status = Column(String(20), default="pending")
