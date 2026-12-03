
from collections import Counter

part = "roygbv"


tests = ["rybryb","vrvbvg","groovyyoyo","roygbvroygbvroygbv"]

def best(program, test):
	opt = {}
	for l in test:
		if l.isalpha():
			opt[l] = program[1:].index(l)
	# print(">",opt, max(opt, key=opt.get))
	return  max(opt, key=opt.get)


# for content in tests:
with open("input.txt","r", encoding="utf-8") as file:
	content = file.read().rstrip('\n');
	print(content)
	program = ""
	distance=0
	pos=0
	while len(program) < len(part)*2:
		program += part;
	prog=""
	while len(content)>0:
		while len(program) < len(part)*2:
			program += part;
		step = best(program,content)
		prog += step
		content = content.replace(step,"",1)

	# print(prog)
	content = prog
	for instr in content:
		while len(program) < len(part)*2:
			program += part;
		if instr.isalpha():
			program = program[pos+1:]
			pos = program.index(instr)
			distance += pos+1
			# print(instr, pos, program, distance)
		# print (program)
	# print(">>",distance)

	print(">>",content,distance)

