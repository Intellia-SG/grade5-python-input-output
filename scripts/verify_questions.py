import io
import contextlib
from unittest.mock import patch

# Spot-verify tricky Grade 5 Python I/O code snippets in real Python 3.12
def run_py(code, inputs=None):
    inputs = list(inputs or [])
    buf = io.StringIO()
    def fake_input(prompt=""):
        if prompt:
            buf.write(prompt)
        return inputs.pop(0) if inputs else ""
    with patch("builtins.input", side_effect=fake_input), contextlib.redirect_stdout(buf):
        exec(code, {})
    return buf.getvalue()

checks = [
    ('print("Welcome to Python")', [], "Welcome to Python\n"),
    ('print(42)', [], "42\n"),
    ('print(6 + 4)', [], "10\n"),
    ('print("6 + 4")', [], "6 + 4\n"),
    ('print("Age:", 11)', [], "Age: 11\n"),
    ('print("Stars:", 3 * 5)', [], "Stars: 15\n"),
    ('a = input()\nb = input()\nprint(a + b)', ["4", "7"], "47\n"),
    ('print("Hi " + "Zara" + "!")', [], "Hi Zara!\n"),
    ('print("Ha" * 3)', [], "HaHaHa\n"),
    ('points = 25\nprint("XP: " + str(points))', [], "XP: 25\n"),
    ('n = int(input("Pick: "))\nprint(n + 5)', ["8"], "Pick: 13\n"),
    ('a = int(input())\nb = int(input())\nprint(a * b)', ["6", "4"], "24\n"),
    ('cost = float(input())\nprint(cost * 2)', ["2.5"], "5.0\n"),
    ('total = int(input())\nprint(total / 2)', ["10"], "5.0\n"),
    ('name = "Leo"\nprint(f"Hi {name}!")', [], "Hi Leo!\n"),
    ('price = 4.5\nprint(f"Cost: ${price:.2f}")', [], "Cost: $4.50\n"),
    ('print("Red", "Blue", "Green", sep="-")', [], "Red-Blue-Green\n"),
    ('print("Py", "thon", sep="")', [], "Python\n"),
    ('print("Ready", end=" ")\nprint("Set")', [], "Ready Set\n"),
    ('print("Go", end="!!!")\nprint("Team")', [], "Go!!!Team\n"),
    ('print("A", "B", sep=",", end=".")', [], "A,B."),
    ('print("One", "Two", sep="\\n")', [], "One\nTwo\n"),
    ('print("Hi\\nBye")', [], "Hi\nBye\n"),
    ('print("She said \\"Cool!\\"")', [], 'She said "Cool!"\n'),
    ('print(r"C:\\new")', [], 'C:\\new\n'),
    ('n = input()\nc = int(input())\nprint(n * c)', ["Sam", "3"], "SamSamSam\n"),
    ('x = input()\ny = input()\nprint(int(x + y) + 1)', ["4", "5"], "46\n"),
    ('coins = int(input())\ncoins = coins + 5\nprint(f"Bag: {coins}", end="!")', ["10"], "Bag: 15!"),
    ('print("Py", end="-")\nprint("Code", "5", sep=":")', [], "Py-Code:5\n"),
    ('p = float(input())\nq = int(input())\nprint(f"Due: ${p * q:.2f}")', ["2.5", "4"], "Due: $10.00\n"),
    ('a = "7"\nb = 2\nprint(a, b, sep="", end="\\nDone")', [], "72\nDone"),
    ('name = input()\nprint(f"{name[0]}:{len(name)}")', ["Ada"], "A:3\n"),
    ('x = int(input())\nprint(x, x * 2, x * 3, sep=" -> ")', ["6"], "6 -> 12 -> 18\n"),
    ('print("1\\t2\\n3", end="!")', [], "1\t2\n3!"),
    ('u = input()\na = int(input())\nprint(f"Coder {u}", f"Age {a + 1}", sep=" | ")', ["Mia", "12"], "Coder Mia | Age 13\n"),
]

for code, ins, expected in checks:
    got = run_py(code, ins)
    assert got == expected, f"Mismatch for:\n{code}\nExpected: {expected!r}\nGot: {got!r}"

# Error checks
error_checks = [
    ('print("Score: " + 10)', [], TypeError),
    ('int("4.5")', [], ValueError),
    ('int("hello")', [], ValueError),
    ('a = int(input())\nb = input()\nprint(a + b)', ["5", "3"], TypeError),
    ('print(Python)', [], NameError),
    ('print(f"Hi {missing_name}")', [], NameError),
]

for code, ins, err_type in error_checks:
    try:
        run_py(code, ins)
        raise AssertionError(f"Expected {err_type} for {code}")
    except err_type:
        pass

print(f"Python 3.12 runtime verification PASSED ({len(checks)} output checks + {len(error_checks)} error checks)!")
