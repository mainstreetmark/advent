
from collections import Counter

part = "roygbv"

counts = {}
pos=0;

program = ""
distance = 0

with open("input.txt","r", encoding="utf-8") as file:
	content = file.read();
	print(content)
	for instr in content:
		while len(program) < len(part)*2:
			program += part;
		if instr.isalpha():
			program = program[pos+1:]
			pos = program.index(instr)
			distance += pos+1
			print(instr, pos, program, distance)
		# print (program)
	print(">>",distance)

