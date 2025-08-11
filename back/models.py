import re
from pydantic import BaseModel, Field


class StreamAssembler(BaseModel):
    buffer: str = Field(default="", exclude=True)
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self._complete_quoted_re = re.compile(
            r'\\start_(?P<tag>[A-Za-z_]+\d*)\s*"(?P<content>(?:\\.|[^"\\])*)"\s*\\end_(?P=tag)',
            re.DOTALL
        )

    def feed(self, chunk: str):
        self.buffer += chunk
        match = self._complete_quoted_re.search(self.buffer)
        if match:
            content = match.group('content')
            self.buffer = self.buffer[match.end():]
            return content
        return None