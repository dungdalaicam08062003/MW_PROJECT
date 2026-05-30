import datetime

class NumberPhone:
    def __init__(self, phone_id: int, relation: str, phoneNumber: str, created_at: datetime):
        self.phone_id = phone_id
        self.relation = relation
        self.number = phoneNumber
        self.created_at = created_at
    def to_dict(self):
        return{
            "phone_id": self.phoneId,
            "relation": self.relation,
            "number": self.number,
            "created_at": self.created_at
        }