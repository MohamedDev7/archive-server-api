import sys, json
from camel_tools.morphology.database import MorphologyDB
from camel_tools.morphology.analyzer import Analyzer

db = MorphologyDB.builtin_db()
analyzer = Analyzer(db)

tags = json.loads(sys.argv[1])

def is_valid(word):
    return len(analyzer.analyze(word)) > 0

valid_tags = [tag for tag in tags if is_valid(tag)]

print(json.dumps(valid_tags))
