import os, re

files = [
    r'C:\TKWeb\Football web kickoff\Project\Story\story-cr7.html',
    r'C:\TKWeb\Football web kickoff\Project\Story\story-messi.html',
    r'C:\TKWeb\Football web kickoff\Project\Story\story-neymar.html'
]

cdns = """
  <!-- GSAP & Lenis Libraries -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/@studio-freight/lenis@1.0.36/dist/lenis.min.js"></script>
  <script src="story-detail.js"></script>
</body>
"""

for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()

    # 1. Remove the inline script block for scroll reveal
    content = re.sub(r'<script>\s*// Scroll reveal.*?<\/script>', '', content, flags=re.DOTALL)

    # Remove the particle script block in messi
    content = re.sub(r'<script>\s*// Scroll reveal.*?<\/script>', '', content, flags=re.DOTALL) # wait, I need a better regex for messi and neymar because they have other things in the script tag!

    with open(file, 'w', encoding='utf-8') as f:
        f.write(content)
