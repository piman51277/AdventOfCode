import re
from z3 import Real, Solver, RealVal, sat

VAR = re.compile(r"[A-Z]+_[xy]")
variables = {}

def var(name):
    return variables.setdefault(name, Real(name))

def parse_rhs(rhs):
    total = RealVal(0)
    for name in VAR.findall(rhs):
        total += RealVal("0.5") * var(name) if "0.5*" + \
            name in rhs else var(name)
    rest = re.sub(r"(0\.5\*)?[A-Z]+_[xy]", "", rhs).replace(" ", "")
    for n in re.findall(r"[+-]?\d+", rest.replace("+-", "-")):
        total += int(n)
    return total

s = Solver()
for line in open("equations.txt"):
    line = line.strip()
    if line:
        lhs, rhs = line.split("=")
        s.add(var(lhs.strip()) == parse_rhs(rhs))

assert s.check() == sat
m = s.model()
print(m.eval(variables["X_x"], model_completion=True),
      m.eval(variables["X_y"], model_completion=True))
