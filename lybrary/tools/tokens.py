"""Local measurement only. Never download a vocabulary during command execution."""
import sys
import tiktoken
import tiktoken.load

def offline(*args, **kwargs):
    raise RuntimeError("Tokenizer cache unavailable")

tiktoken.load.read_file = offline
enc = tiktoken.get_encoding("o200k_base")
print(len(enc.encode_ordinary(sys.stdin.buffer.read().decode("utf-8"))))
