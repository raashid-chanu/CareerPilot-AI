CODING_PROBLEMS = [
    {
        "id": "two-sum",
        "title": "Two Sum",
        "difficulty": "Easy",
        "category": "Arrays & Hashing",
        "function_name": "solve",
        "description": "Given an array of integers `nums` and an integer `target`, return the indices `[i, j]` of the two numbers such that they add up to `target`. Assume each input has exactly one solution and you may not use the same element twice.",
        "constraints": [
            "2 <= nums.length <= 10^4",
            "-10^9 <= nums[i] <= 10^9",
            "Return indices in ascending order [i, j].",
        ],
        "examples": [
            {"input": {"nums": [2, 7, 11, 15], "target": 9}, "output": [0, 1]},
            {"input": {"nums": [3, 2, 4], "target": 6}, "output": [1, 2]},
        ],
        "starter_code": {
            "javascript": "function solve(input) {\n  const { nums, target } = input;\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n",
            "python": "def solve(data):\n    nums = data['nums']\n    target = data['target']\n    seen = {}\n    for i, num in enumerate(nums):\n        need = target - num\n        if need in seen:\n            return [seen[need], i]\n        seen[num] = i\n    return []\n",
        },
        "test_cases": [
            {"input": {"nums": [2, 7, 11, 15], "target": 9}, "expected": [0, 1]},
            {"input": {"nums": [3, 2, 4], "target": 6}, "expected": [1, 2]},
            {"input": {"nums": [3, 3], "target": 6}, "expected": [0, 1]},
            {"input": {"nums": [-3, 4, 3, 90], "target": 0}, "expected": [0, 2]},
        ],
    },
    {
        "id": "valid-parentheses",
        "title": "Valid Parentheses",
        "difficulty": "Easy",
        "category": "Stack",
        "function_name": "solve",
        "description": "Given a string `s` containing only the characters `(`, `)`, `{`, `}`, `[`, `]`, return `true` if the input string has valid, properly nested brackets, otherwise `false`.",
        "constraints": [
            "1 <= s.length <= 10^4",
            "s consists of parentheses only '()[]{}'.",
        ],
        "examples": [
            {"input": {"s": "()[]{}"}, "output": True},
            {"input": {"s": "(]"}, "output": False},
        ],
        "starter_code": {
            "javascript": "function solve(input) {\n  const { s } = input;\n  // Write your solution here\n  return false;\n}\n",
            "python": "def solve(data):\n    s = data['s']\n    # Write your solution here\n    return False\n",
        },
        "test_cases": [
            {"input": {"s": "()"}, "expected": True},
            {"input": {"s": "()[]{}"}, "expected": True},
            {"input": {"s": "(]"}, "expected": False},
            {"input": {"s": "([{}])"}, "expected": True},
            {"input": {"s": "((("}, "expected": False},
        ],
    },
    {
        "id": "max-subarray",
        "title": "Maximum Subarray Sum",
        "difficulty": "Medium",
        "category": "Dynamic Programming / Kadane",
        "function_name": "solve",
        "description": "Given an integer array `nums`, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.",
        "constraints": [
            "1 <= nums.length <= 10^5",
            "-10^4 <= nums[i] <= 10^4",
        ],
        "examples": [
            {"input": {"nums": [-2, 1, -3, 4, -1, 2, 1, -5, 4]}, "output": 6},
            {"input": {"nums": [5, 4, -1, 7, 8]}, "output": 23},
        ],
        "starter_code": {
            "javascript": "function solve(input) {\n  const { nums } = input;\n  // Write Kadane's algorithm here\n  return 0;\n}\n",
            "python": "def solve(data):\n    nums = data['nums']\n    # Write Kadane's algorithm here\n    return 0\n",
        },
        "test_cases": [
            {"input": {"nums": [-2, 1, -3, 4, -1, 2, 1, -5, 4]}, "expected": 6},
            {"input": {"nums": [1]}, "expected": 1},
            {"input": {"nums": [5, 4, -1, 7, 8]}, "expected": 23},
            {"input": {"nums": [-5, -2, -9]}, "expected": -2},
        ],
    },
    {
        "id": "longest-substring",
        "title": "Longest Substring Without Repeating Characters",
        "difficulty": "Medium",
        "category": "Sliding Window",
        "function_name": "solve",
        "description": "Given a string `s`, find the length of the longest substring without repeating characters.",
        "constraints": [
            "0 <= s.length <= 5 * 10^4",
            "s consists of English letters, digits, symbols, and spaces.",
        ],
        "examples": [
            {"input": {"s": "abcabcbb"}, "output": 3},
            {"input": {"s": "bbbbb"}, "output": 1},
        ],
        "starter_code": {
            "javascript": "function solve(input) {\n  const { s } = input;\n  // Use a sliding window\n  return 0;\n}\n",
            "python": "def solve(data):\n    s = data['s']\n    # Use a sliding window\n    return 0\n",
        },
        "test_cases": [
            {"input": {"s": "abcabcbb"}, "expected": 3},
            {"input": {"s": "bbbbb"}, "expected": 1},
            {"input": {"s": "pwwkew"}, "expected": 3},
            {"input": {"s": ""}, "expected": 0},
        ],
    },
    {
        "id": "merge-intervals",
        "title": "Merge Overlapping Intervals",
        "difficulty": "Medium",
        "category": "Sorting & Intervals",
        "function_name": "solve",
        "description": "Given an array of `intervals` where `intervals[i] = [start_i, end_i]`, merge all overlapping intervals and return an array of the non-overlapping intervals sorted by start time.",
        "constraints": [
            "1 <= intervals.length <= 10^4",
            "intervals[i].length == 2",
        ],
        "examples": [
            {
                "input": {"intervals": [[1, 3], [2, 6], [8, 10], [15, 18]]},
                "output": [[1, 6], [8, 10], [15, 18]],
            }
        ],
        "starter_code": {
            "javascript": "function solve(input) {\n  const { intervals } = input;\n  // Sort and merge intervals\n  return [];\n}\n",
            "python": "def solve(data):\n    intervals = data['intervals']\n    # Sort and merge intervals\n    return []\n",
        },
        "test_cases": [
            {
                "input": {"intervals": [[1, 3], [2, 6], [8, 10], [15, 18]]},
                "expected": [[1, 6], [8, 10], [15, 18]],
            },
            {
                "input": {"intervals": [[1, 4], [4, 5]]},
                "expected": [[1, 5]],
            },
            {
                "input": {"intervals": [[1, 4], [0, 4]]},
                "expected": [[0, 4]],
            },
        ],
    },
    {
        "id": "trapping-rain-water",
        "title": "Trapping Rain Water",
        "difficulty": "Hard",
        "category": "Two Pointers",
        "function_name": "solve",
        "description": "Given `n` non-negative integers representing an elevation map where the width of each bar is `1`, compute how much water it can trap after raining.",
        "constraints": [
            "1 <= height.length <= 2 * 10^4",
            "0 <= height[i] <= 10^5",
        ],
        "examples": [
            {"input": {"height": [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]}, "output": 6},
            {"input": {"height": [4, 2, 0, 3, 2, 5]}, "output": 9},
        ],
        "starter_code": {
            "javascript": "function solve(input) {\n  const { height } = input;\n  // Two-pointer O(n) solution\n  return 0;\n}\n",
            "python": "def solve(data):\n    height = data['height']\n    # Two-pointer O(n) solution\n    return 0\n",
        },
        "test_cases": [
            {"input": {"height": [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]}, "expected": 6},
            {"input": {"height": [4, 2, 0, 3, 2, 5]}, "expected": 9},
            {"input": {"height": [1, 2, 3]}, "expected": 0},
        ],
    },
]
