from datetime import datetime

from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import MetaData


metadata_obj = MetaData(schema="public")


class Base(DeclarativeBase):
    metadata = metadata_obj

    def as_dict(
        self,
        transform_dates: bool = False,
        fields_to_exclude: list[str] | None = None,
    ) -> dict:
        temp_dict = dict(self.__dict__)
        temp_dict.pop("_sa_instance_state", None)

        if fields_to_exclude:
            for field_name in fields_to_exclude:
                temp_dict.pop(field_name, None)

        if transform_dates:
            temp_dict = {
                key: (value.timestamp() if isinstance(value, datetime) else value)
                for key, value in temp_dict.items()
            }

        return temp_dict
