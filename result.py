students = ["Ahmad", "Ali", "Ayan"]

marks = [85, 62, 35]


def get_grade(marks):
    if marks >= 80:
        return "A"
    elif marks >= 60:
        return "B"
    elif marks >= 40:
        return "C"
    else:
        return "Fail"

for i in range(len(students)):
    grade = get_grade(marks[i])
    print(f"{students[i]} {marks[i]} Grade: {grade}")