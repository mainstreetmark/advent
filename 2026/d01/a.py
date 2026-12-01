
from collections import Counter

counts = {}

with open("input.txt","r", encoding="utf-8") as file:
	content = file.read();
	print(content)
	# for line in content.splitlines():
	# 	num=line.strip();
	# 	if num not in counts:
	# 		counts[num]=0
	# 	counts[num] += 1
	counts = Counter(content.splitlines())
	print(counts)

	common = counts.most_common(3);
	print(common)
	top3_keys = [item for item, count in counts.most_common(3)]
	print(top3_keys)

	prod = 1
	for val in top3_keys:
		prod *= int(val)

	print(">>", prod)

