import datetime

class User:
    def __init__(self, userId: int, name: str,created_at: datetime):
        self.userId = userId
        self.name = name
        self.created_at = created_at

    def to_dict(self):
        return {
            "user_id": self.userId,
            "username": self.name,
            "created_at": self.created_at
        }
    
class Account:
    def __init__(self, userId: int, email: str, password: str):
        self.userId = userId
        self.email = email
        self.password = password

    def to_dict(self):
        return {
            "user_id": self.userId,
            "email": self.email,
            "password": self.password
        }