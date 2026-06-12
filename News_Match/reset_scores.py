import re

with open('match.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Reset Table Rows
# Replace <td> numbers </td> with 0s for stats
table_stats_pattern = r'<td>\d+</td><td>\d+</td><td>\d+</td><td>\d+</td><td>[+-]?\d+</td>\s*<td class=\"points\">\d+</td>'
zero_stats = '<td>0</td><td>0</td><td>0</td><td>0</td><td>0</td>\n                    <td class="points">0</td>'
html = re.sub(table_stats_pattern, zero_stats, html)

# 2. Remove rank-qualified class
html = html.replace(' class="rank-qualified"', '')

# 3. Reset matches
html = html.replace('schedule-item--done', 'schedule-item--upcoming')

match_score_pattern = r'<div class=\"schedule-score schedule-score--done\">[^<]+</div>'
vs_score = '<div class="schedule-score schedule-score--vs">VS</div>'
html = re.sub(match_score_pattern, vs_score, html)

with open('match.html', 'w', encoding='utf-8') as f:
    f.write(html)
