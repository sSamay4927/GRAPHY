import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Algorithm Visualizer - Premium sorting & searching visualization platform
 */

// Algorithm categories and their algorithms
const ALGORITHMS = {
  sorting: [
    { id: 'bubble', name: 'Bubble Sort' },
    { id: 'selection', name: 'Selection Sort' },
    { id: 'insertion', name: 'Insertion Sort' },
    { id: 'merge', name: 'Merge Sort' },
    { id: 'quick', name: 'Quick Sort' },
    { id: 'heap', name: 'Heap Sort' },
    { id: 'counting', name: 'Counting Sort' },
    { id: 'radix', name: 'Radix Sort' },
    { id: 'bucket', name: 'Bucket Sort' },
  ],
  searching: [
    { id: 'linear', name: 'Linear Search' },
    { id: 'binary', name: 'Binary Search' },
  ],
};

// Algorithm explanations with detailed learning content
const ALGORITHM_INFO = {
  bubble: {
    name: 'Bubble Sort',
    description: 'Repeatedly swaps adjacent elements if they are in the wrong order.',
    timeComplexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' },
    spaceComplexity: 'O(1)',
    stable: true,
    inPlace: true,
    whenToUse: 'Educational purposes. Simple but inefficient for large datasets.',
    howItWorks: `Bubble Sort works by repeatedly stepping through the list, comparing adjacent elements and swapping them if they are in the wrong order. The pass through the list is repeated until the list is sorted.

The algorithm gets its name because smaller elements "bubble" to the top of the list with each iteration.

Step-by-step process:
1. Start at the beginning of the array
2. Compare the first two elements
3. If the first is greater than the second, swap them
4. Move to the next pair and repeat
5. After each pass, the largest unsorted element is in its correct position
6. Repeat until no swaps are needed`,
    pseudocode: `for i = 0 to n-1:
    for j = 0 to n-i-1:
        if arr[j] > arr[j+1]:
            swap(arr[j], arr[j+1])`,
    advantages: ['Simple to understand and implement', 'No additional memory needed', 'Stable sorting algorithm', 'Can detect if list is already sorted'],
    disadvantages: ['O(n²) time complexity makes it slow for large datasets', 'Not suitable for large datasets', 'Many swaps even for nearly sorted arrays'],
  },
  selection: {
    name: 'Selection Sort',
    description: 'Finds the minimum element and places it at the beginning.',
    timeComplexity: { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)' },
    spaceComplexity: 'O(1)',
    stable: false,
    inPlace: true,
    whenToUse: 'When memory writes are expensive. Simple implementation.',
    howItWorks: `Selection Sort divides the input list into two parts: a sorted portion at the left end and an unsorted portion at the right end. Initially, the sorted portion is empty.

The algorithm repeatedly selects the smallest element from the unsorted portion and moves it to the sorted portion.

Step-by-step process:
1. Find the minimum element in the unsorted array
2. Swap it with the first element of the unsorted portion
3. Move the boundary of sorted portion one element to the right
4. Repeat until the entire array is sorted`,
    pseudocode: `for i = 0 to n-1:
    min_idx = i
    for j = i+1 to n:
        if arr[j] < arr[min_idx]:
            min_idx = j
    swap(arr[i], arr[min_idx])`,
    advantages: ['Simple to implement', 'Performs well on small lists', 'Minimizes number of swaps (O(n) swaps)', 'In-place sorting'],
    disadvantages: ['O(n²) time complexity', 'Not stable', 'Does not adapt to partially sorted arrays'],
  },
  insertion: {
    name: 'Insertion Sort',
    description: 'Builds sorted array one element at a time by inserting into correct position.',
    timeComplexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' },
    spaceComplexity: 'O(1)',
    stable: true,
    inPlace: true,
    whenToUse: 'Small datasets or nearly sorted arrays. Online algorithm.',
    howItWorks: `Insertion Sort builds the final sorted array one item at a time. It is much like sorting playing cards in your hands.

The algorithm iterates through the array, and for each element, it finds the correct position in the already-sorted portion and inserts it there.

Step-by-step process:
1. Start with the second element (first element is already "sorted")
2. Compare the current element with the previous elements
3. Shift all larger elements one position to the right
4. Insert the current element in its correct position
5. Repeat for all remaining elements`,
    pseudocode: `for i = 1 to n-1:
    key = arr[i]
    j = i - 1
    while j >= 0 and arr[j] > key:
        arr[j+1] = arr[j]
        j = j - 1
    arr[j+1] = key`,
    advantages: ['Simple implementation', 'Efficient for small data sets', 'Adaptive - O(n) for nearly sorted arrays', 'Stable', 'In-place', 'Online algorithm'],
    disadvantages: ['O(n²) for random data', 'Slow for large unsorted datasets'],
  },
  merge: {
    name: 'Merge Sort',
    description: 'Divides array into halves, sorts them, and merges back.',
    timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' },
    spaceComplexity: 'O(n)',
    stable: true,
    inPlace: false,
    whenToUse: 'Large datasets. Guaranteed O(n log n). External sorting.',
    howItWorks: `Merge Sort is a divide-and-conquer algorithm that divides the input array into two halves, recursively sorts them, and then merges the sorted halves.

The key operation is the merge step, which combines two sorted arrays into one sorted array.

Step-by-step process:
1. Divide the unsorted array into n sub-arrays, each containing one element
2. Repeatedly merge sub-arrays to produce new sorted sub-arrays
3. Continue until there is only one sub-array remaining

The merge operation:
1. Compare the first elements of both arrays
2. Take the smaller one and add to result
3. Repeat until all elements are merged`,
    pseudocode: `mergeSort(arr, left, right):
    if left < right:
        mid = (left + right) / 2
        mergeSort(arr, left, mid)
        mergeSort(arr, mid+1, right)
        merge(arr, left, mid, right)`,
    advantages: ['Guaranteed O(n log n) time complexity', 'Stable sort', 'Parallelizable', 'Good for linked lists', 'Good for external sorting'],
    disadvantages: ['Requires O(n) extra space', 'Slower for small arrays due to overhead', 'Not in-place'],
  },
  quick: {
    name: 'Quick Sort',
    description: 'Partitions array around a pivot and recursively sorts partitions.',
    timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)' },
    spaceComplexity: 'O(log n)',
    stable: false,
    inPlace: true,
    whenToUse: 'General purpose. Fastest in practice for most cases.',
    howItWorks: `Quick Sort is a divide-and-conquer algorithm that selects a 'pivot' element and partitions the array around it.

Elements smaller than the pivot go to the left, and elements greater go to the right. This process is then applied recursively.

Step-by-step process:
1. Choose a pivot element (commonly last, first, or median)
2. Partition: reorder array so elements < pivot come before, elements > pivot come after
3. Recursively apply to the sub-array of elements less than pivot
4. Recursively apply to the sub-array of elements greater than pivot`,
    pseudocode: `quickSort(arr, low, high):
    if low < high:
        pivot = partition(arr, low, high)
        quickSort(arr, low, pivot-1)
        quickSort(arr, pivot+1, high)

partition(arr, low, high):
    pivot = arr[high]
    i = low - 1
    for j = low to high-1:
        if arr[j] < pivot:
            i++
            swap(arr[i], arr[j])
    swap(arr[i+1], arr[high])
    return i + 1`,
    advantages: ['Very fast in practice', 'In-place (O(log n) stack space)', 'Cache-friendly', 'Tail-recursive optimizable'],
    disadvantages: ['O(n²) worst case', 'Not stable', 'Pivot selection affects performance'],
  },
  heap: {
    name: 'Heap Sort',
    description: 'Builds a max heap and repeatedly extracts the maximum.',
    timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' },
    spaceComplexity: 'O(1)',
    stable: false,
    inPlace: true,
    whenToUse: 'When guaranteed O(n log n) and O(1) space is needed.',
    howItWorks: `Heap Sort uses a binary heap data structure. It first builds a max-heap from the input data, then repeatedly extracts the maximum element.

A binary heap is a complete binary tree where the parent node is always greater (max-heap) or smaller (min-heap) than its children.

Step-by-step process:
1. Build a max-heap from the input array
2. The largest element is at the root
3. Swap the root with the last element
4. Reduce heap size by 1
5. Heapify the root
6. Repeat until heap size is 1`,
    pseudocode: `heapSort(arr):
    buildMaxHeap(arr)
    for i = n-1 to 1:
        swap(arr[0], arr[i])
        heapify(arr, 0, i)

heapify(arr, i, n):
    largest = i
    left = 2*i + 1
    right = 2*i + 2
    if left < n and arr[left] > arr[largest]:
        largest = left
    if right < n and arr[right] > arr[largest]:
        largest = right
    if largest != i:
        swap(arr[i], arr[largest])
        heapify(arr, largest, n)`,
    advantages: ['Guaranteed O(n log n)', 'In-place', 'No worst case like Quick Sort', 'Good for finding k largest/smallest elements'],
    disadvantages: ['Not stable', 'Poor cache performance', 'Slower than Quick Sort in practice'],
  },
  counting: {
    name: 'Counting Sort',
    description: 'Counts occurrences and calculates positions for each element.',
    timeComplexity: { best: 'O(n + k)', average: 'O(n + k)', worst: 'O(n + k)' },
    spaceComplexity: 'O(k)',
    stable: true,
    inPlace: false,
    whenToUse: 'Integer keys with small range. Linear time possible.',
    howItWorks: `Counting Sort is a non-comparison sorting algorithm. It counts the number of objects having distinct key values, then uses arithmetic to determine positions.

It works by counting occurrences of each unique element and using these counts to place elements directly in their correct positions.

Step-by-step process:
1. Find the range of input elements (k = max - min + 1)
2. Create a count array of size k, initialized to 0
3. Count each element's occurrences
4. Modify count array to store cumulative counts
5. Build output array using count array
6. Copy output to original array`,
    pseudocode: `countingSort(arr):
    max = findMax(arr)
    count = array of size max+1, all zeros
    
    for each element in arr:
        count[element]++
    
    for i = 1 to max:
        count[i] += count[i-1]
    
    for i = n-1 to 0:
        output[count[arr[i]]-1] = arr[i]
        count[arr[i]]--`,
    advantages: ['Linear time O(n + k)', 'Stable', 'Simple when range is known', 'No comparisons needed'],
    disadvantages: ['Only works for integers', 'Requires extra space O(k)', 'Inefficient if k >> n'],
  },
  radix: {
    name: 'Radix Sort',
    description: 'Sorts digits from least to most significant using counting sort.',
    timeComplexity: { best: 'O(nk)', average: 'O(nk)', worst: 'O(nk)' },
    spaceComplexity: 'O(n + k)',
    stable: true,
    inPlace: false,
    whenToUse: 'Fixed-length integers or strings. Can beat O(n log n).',
    howItWorks: `Radix Sort processes digits from least significant to most significant (LSD) or vice versa (MSD). It uses a stable sort (usually Counting Sort) as a subroutine.

The key insight is that if we stably sort by each digit, the final result will be sorted.

Step-by-step process:
1. Find the maximum number to know the number of digits
2. For each digit position (from least to most significant):
   - Sort all numbers based on that digit using Counting Sort
3. After processing all digits, the array is sorted`,
    pseudocode: `radixSort(arr):
    max = findMax(arr)
    exp = 1
    
    while max/exp > 0:
        countingSortByDigit(arr, exp)
        exp *= 10

countingSortByDigit(arr, exp):
    // Sort based on digit at position exp
    digit = (arr[i] / exp) % 10`,
    advantages: ['O(nk) can beat O(n log n)', 'Stable', 'Works well for fixed-length data', 'Linear time when k is constant'],
    disadvantages: ['Only for integers/strings', 'Extra space needed', 'Not in-place'],
  },
  bucket: {
    name: 'Bucket Sort',
    description: 'Distributes elements into buckets, sorts buckets, then concatenates.',
    timeComplexity: { best: 'O(n + k)', average: 'O(n + k)', worst: 'O(n²)' },
    spaceComplexity: 'O(n)',
    stable: true,
    inPlace: false,
    whenToUse: 'Uniformly distributed data over a range.',
    howItWorks: `Bucket Sort distributes elements into several buckets based on their values. Each bucket is then sorted individually using another algorithm or recursively.

It assumes uniform distribution of input over a range.

Step-by-step process:
1. Create n empty buckets (or lists)
2. For each element, calculate which bucket it belongs to
3. Insert element into its bucket
4. Sort each non-empty bucket
5. Concatenate all buckets in order`,
    pseudocode: `bucketSort(arr):
    n = length(arr)
    buckets = array of n empty lists
    
    for each element in arr:
        index = floor(n * element / (max+1))
        buckets[index].append(element)
    
    for each bucket in buckets:
        sort(bucket)
    
    concatenate all buckets`,
    advantages: ['O(n) average case with uniform distribution', 'Stable if underlying sort is stable', 'Simple for floating-point numbers'],
    disadvantages: ['O(n²) worst case', 'Requires uniform distribution', 'Extra space for buckets'],
  },
  linear: {
    name: 'Linear Search',
    description: 'Sequentially checks each element until the target is found.',
    timeComplexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)' },
    spaceComplexity: 'O(1)',
    stable: null,
    inPlace: true,
    whenToUse: 'Unsorted arrays. Small datasets. Simple implementation.',
    howItWorks: `Linear Search is the simplest search algorithm. It sequentially checks each element of the list until a match is found or the whole list has been searched.

Step-by-step process:
1. Start from the first element
2. Compare the current element with the target
3. If match found, return the position
4. If no match, move to the next element
5. Repeat until element found or end of list`,
    pseudocode: `linearSearch(arr, target):
    for i = 0 to n-1:
        if arr[i] == target:
            return i
    return -1  // not found`,
    advantages: ['Simple to implement', 'Works on unsorted arrays', 'No preprocessing required', 'Works on any data type'],
    disadvantages: ['O(n) time - slow for large datasets', 'Not efficient for repeated searches'],
  },
  binary: {
    name: 'Binary Search',
    description: 'Repeatedly divides sorted array in half to find target.',
    timeComplexity: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)' },
    spaceComplexity: 'O(1)',
    stable: null,
    inPlace: true,
    whenToUse: 'Sorted arrays. Very efficient for large datasets.',
    howItWorks: `Binary Search is an efficient algorithm for finding an item in a sorted array. It works by repeatedly dividing in half the portion of the list that could contain the item.

The key requirement is that the array must be sorted.

Step-by-step process:
1. Find the middle element
2. If middle equals target, search is complete
3. If target is less than middle, search the left half
4. If target is greater than middle, search the right half
5. Repeat until element found or search space is empty`,
    pseudocode: `binarySearch(arr, target):
    low = 0
    high = n - 1
    
    while low <= high:
        mid = (low + high) / 2
        if arr[mid] == target:
            return mid
        else if arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    
    return -1  // not found`,
    advantages: ['O(log n) time - very efficient', 'Simple implementation', 'Works well for large datasets'],
    disadvantages: ['Requires sorted array', 'Not suitable for linked lists', 'Array must remain sorted for repeated searches'],
  },
};

// Color scheme for visualization - Apple system colors
const COLORS = {
  default: 'bg-[#e5e5ea]',
  comparing: 'bg-[#ff9f0a]',
  swapping: 'bg-[#ff3b30]',
  sorted: 'bg-[#34c759]',
  pivot: 'bg-[#af52de]',
  active: 'bg-[#007aff]',
  found: 'bg-[#34c759]',
  closest: 'bg-[#ff9f0a]',
  notFound: 'bg-[#ff3b30]',
  bucket: 'bg-[#5ac8fa]/30',
  low: 'bg-[#ffcc00]',
  high: 'bg-[#ff9500]',
  mid: 'bg-[#af52de]',
};

function AlgorithmVisualizer() {
  const [category, setCategory] = useState('sorting');
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('bubble');
  const [array, setArray] = useState([]);
  const [arraySize, setArraySize] = useState(15);
  const [steps, setSteps] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  const [searchTarget, setSearchTarget] = useState(null);
  const [manualTarget, setManualTarget] = useState('');
  const [customArrayInput, setCustomArrayInput] = useState('');
  const [inputError, setInputError] = useState('');
  const [buckets, setBuckets] = useState([]);
  
  const playIntervalRef = useRef(null);

  // Generate random array
  const generateArray = useCallback(() => {
    const newArray = Array.from({ length: arraySize }, () => 
      Math.floor(Math.random() * 100) + 5
    );
    setArray(newArray);
    setSteps([]);
    setCurrentStep(0);
    setBuckets([]);
    setIsPlaying(false);
    setInputError('');
    
    // For searching, sort the array and set a target
    if (category === 'searching') {
      const sorted = [...newArray].sort((a, b) => a - b);
      setArray(sorted);
      setSearchTarget(sorted[Math.floor(Math.random() * sorted.length)]);
    }
  }, [arraySize, category]);

  // Handle custom array input
  const handleCustomArrayInput = () => {
    setInputError('');
    
    if (!customArrayInput.trim()) {
      setInputError('Please enter array values');
      return;
    }

    // Parse comma or space separated numbers
    const values = customArrayInput
      .split(/[,\s]+/)
      .map(v => parseInt(v.trim()))
      .filter(v => !isNaN(v));

    if (values.length < 2) {
      setInputError('Please enter at least 2 numbers');
      return;
    }

    if (values.length > 30) {
      setInputError('Maximum 30 elements allowed');
      return;
    }

    // For searching algorithms, sort the array
    if (category === 'searching') {
      const sorted = [...values].sort((a, b) => a - b);
      setArray(sorted);
      setSearchTarget(sorted[Math.floor(Math.random() * sorted.length)]);
    } else {
      setArray(values);
    }

    setSteps([]);
    setCurrentStep(0);
    setBuckets([]);
    setIsPlaying(false);
    setCustomArrayInput('');
  };

  // Initialize array on mount and when size/category changes
  useEffect(() => {
    generateArray();
  }, [arraySize, category]);

  // Algorithm implementations that generate steps
  const generateSteps = useCallback(() => {
    const arr = [...array];
    const newSteps = [];
    
    const addStep = (arr, highlights = {}, description = '', extra = {}) => {
      newSteps.push({
        array: [...arr],
        highlights,
        description,
        ...extra,
      });
    };

    switch (selectedAlgorithm) {
      case 'bubble':
        bubbleSort(arr, addStep);
        break;
      case 'selection':
        selectionSort(arr, addStep);
        break;
      case 'insertion':
        insertionSort(arr, addStep);
        break;
      case 'merge':
        mergeSort(arr, 0, arr.length - 1, addStep);
        break;
      case 'quick':
        quickSort(arr, 0, arr.length - 1, addStep);
        break;
      case 'heap':
        heapSort(arr, addStep);
        break;
      case 'counting':
        countingSort(arr, addStep);
        break;
      case 'radix':
        radixSort(arr, addStep);
        break;
      case 'bucket':
        bucketSort(arr, addStep);
        break;
      case 'linear':
        linearSearch(arr, searchTarget, addStep);
        break;
      case 'binary':
        binarySearch([...arr].sort((a, b) => a - b), searchTarget, addStep);
        break;
    }

    setSteps(newSteps);
    setCurrentStep(0);
  }, [array, selectedAlgorithm, searchTarget]);

  // Sorting algorithm implementations
  function bubbleSort(arr, addStep) {
    const n = arr.length;
    addStep(arr, {}, 'Starting Bubble Sort');
    
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        addStep(arr, { comparing: [j, j + 1] }, `Comparing ${arr[j]} and ${arr[j + 1]}`);
        
        if (arr[j] > arr[j + 1]) {
          addStep(arr, { swapping: [j, j + 1] }, `Swapping ${arr[j]} and ${arr[j + 1]}`);
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          addStep(arr, { swapping: [j, j + 1] }, 'Swap complete');
        }
      }
      addStep(arr, { sorted: [n - 1 - i] }, `Element ${arr[n - 1 - i]} is now in final position`);
    }
    
    addStep(arr, { sorted: Array.from({ length: n }, (_, i) => i) }, 'Array is sorted!');
  }

  function selectionSort(arr, addStep) {
    const n = arr.length;
    addStep(arr, {}, 'Starting Selection Sort');
    
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      addStep(arr, { active: [i] }, `Finding minimum from index ${i}`);
      
      for (let j = i + 1; j < n; j++) {
        addStep(arr, { comparing: [minIdx, j], active: [i] }, `Comparing ${arr[minIdx]} with ${arr[j]}`);
        if (arr[j] < arr[minIdx]) {
          minIdx = j;
          addStep(arr, { pivot: [minIdx], active: [i] }, `New minimum found: ${arr[minIdx]}`);
        }
      }
      
      if (minIdx !== i) {
        addStep(arr, { swapping: [i, minIdx] }, `Swapping ${arr[i]} with minimum ${arr[minIdx]}`);
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      }
      
      addStep(arr, { sorted: Array.from({ length: i + 1 }, (_, idx) => idx) }, `Position ${i} finalized`);
    }
    
    addStep(arr, { sorted: Array.from({ length: n }, (_, i) => i) }, 'Array is sorted!');
  }

  function insertionSort(arr, addStep) {
    const n = arr.length;
    addStep(arr, { sorted: [0] }, 'Starting Insertion Sort. First element is already sorted.');
    
    for (let i = 1; i < n; i++) {
      const key = arr[i];
      let j = i - 1;
      addStep(arr, { active: [i], sorted: Array.from({ length: i }, (_, idx) => idx) }, 
        `Inserting ${key} into sorted portion`);
      
      while (j >= 0 && arr[j] > key) {
        addStep(arr, { comparing: [j, i], sorted: Array.from({ length: i }, (_, idx) => idx) }, 
          `${arr[j]} > ${key}, shifting right`);
        arr[j + 1] = arr[j];
        j--;
      }
      
      arr[j + 1] = key;
      addStep(arr, { sorted: Array.from({ length: i + 1 }, (_, idx) => idx) }, 
        `Inserted ${key} at position ${j + 1}`);
    }
    
    addStep(arr, { sorted: Array.from({ length: n }, (_, i) => i) }, 'Array is sorted!');
  }

  function mergeSort(arr, left, right, addStep) {
    if (left >= right) return;
    
    const mid = Math.floor((left + right) / 2);
    addStep(arr, { active: Array.from({ length: right - left + 1 }, (_, i) => left + i) }, 
      `Dividing: [${left}..${mid}] and [${mid + 1}..${right}]`);
    
    mergeSort(arr, left, mid, addStep);
    mergeSort(arr, mid + 1, right, addStep);
    
    // Merge
    const temp = [];
    let i = left, j = mid + 1;
    
    while (i <= mid && j <= right) {
      addStep(arr, { comparing: [i, j] }, `Comparing ${arr[i]} and ${arr[j]}`);
      if (arr[i] <= arr[j]) {
        temp.push(arr[i++]);
      } else {
        temp.push(arr[j++]);
      }
    }
    
    while (i <= mid) temp.push(arr[i++]);
    while (j <= right) temp.push(arr[j++]);
    
    for (let k = 0; k < temp.length; k++) {
      arr[left + k] = temp[k];
    }
    
    addStep(arr, { sorted: Array.from({ length: right - left + 1 }, (_, i) => left + i) }, 
      `Merged [${left}..${right}]`);
  }

  function quickSort(arr, low, high, addStep) {
    if (low >= high) return;
    
    const pivot = arr[high];
    addStep(arr, { pivot: [high], active: Array.from({ length: high - low + 1 }, (_, i) => low + i) }, 
      `Pivot selected: ${pivot}`);
    
    let i = low - 1;
    
    for (let j = low; j < high; j++) {
      addStep(arr, { comparing: [j], pivot: [high] }, `Comparing ${arr[j]} with pivot ${pivot}`);
      
      if (arr[j] < pivot) {
        i++;
        if (i !== j) {
          addStep(arr, { swapping: [i, j], pivot: [high] }, `Swapping ${arr[i]} and ${arr[j]}`);
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
      }
    }
    
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    addStep(arr, { sorted: [i + 1] }, `Pivot ${pivot} placed at position ${i + 1}`);
    
    quickSort(arr, low, i, addStep);
    quickSort(arr, i + 2, high, addStep);
  }

  function heapSort(arr, addStep) {
    const n = arr.length;
    addStep(arr, {}, 'Starting Heap Sort - Building max heap');
    
    // Build max heap
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      heapify(arr, n, i, addStep);
    }
    
    addStep(arr, {}, 'Max heap built. Extracting elements.');
    
    // Extract elements
    for (let i = n - 1; i > 0; i--) {
      addStep(arr, { swapping: [0, i] }, `Moving max ${arr[0]} to end`);
      [arr[0], arr[i]] = [arr[i], arr[0]];
      addStep(arr, { sorted: Array.from({ length: n - i }, (_, idx) => n - 1 - idx) }, 
        `${arr[i]} in final position`);
      heapify(arr, i, 0, addStep);
    }
    
    addStep(arr, { sorted: Array.from({ length: n }, (_, i) => i) }, 'Array is sorted!');
  }

  function heapify(arr, n, i, addStep) {
    let largest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    
    if (left < n && arr[left] > arr[largest]) {
      largest = left;
    }
    if (right < n && arr[right] > arr[largest]) {
      largest = right;
    }
    
    if (largest !== i) {
      addStep(arr, { swapping: [i, largest] }, `Heapifying: swapping ${arr[i]} with ${arr[largest]}`);
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      heapify(arr, n, largest, addStep);
    }
  }

  function countingSort(arr, addStep) {
    const max = Math.max(...arr);
    const count = new Array(max + 1).fill(0);
    
    addStep(arr, {}, `Counting Sort - Max value: ${max}`);
    
    // Count occurrences
    for (let i = 0; i < arr.length; i++) {
      count[arr[i]]++;
      addStep(arr, { active: [i] }, `Counting ${arr[i]}`);
    }
    
    addStep(arr, {}, 'Counts complete. Rebuilding array.');
    
    // Rebuild array
    let idx = 0;
    for (let i = 0; i <= max; i++) {
      while (count[i] > 0) {
        arr[idx] = i;
        addStep(arr, { sorted: Array.from({ length: idx + 1 }, (_, j) => j) }, 
          `Placing ${i} at index ${idx}`);
        idx++;
        count[i]--;
      }
    }
    
    addStep(arr, { sorted: Array.from({ length: arr.length }, (_, i) => i) }, 'Array is sorted!');
  }

  function radixSort(arr, addStep) {
    const max = Math.max(...arr);
    let exp = 1;
    
    addStep(arr, {}, `Radix Sort - Max value: ${max}`);
    
    while (Math.floor(max / exp) > 0) {
      addStep(arr, {}, `Sorting by digit at position ${Math.log10(exp) + 1}`);
      countingSortByDigit(arr, exp, addStep);
      exp *= 10;
    }
    
    addStep(arr, { sorted: Array.from({ length: arr.length }, (_, i) => i) }, 'Array is sorted!');
  }

  function countingSortByDigit(arr, exp, addStep) {
    const n = arr.length;
    const output = new Array(n);
    const count = new Array(10).fill(0);
    
    for (let i = 0; i < n; i++) {
      const digit = Math.floor(arr[i] / exp) % 10;
      count[digit]++;
    }
    
    for (let i = 1; i < 10; i++) {
      count[i] += count[i - 1];
    }
    
    for (let i = n - 1; i >= 0; i--) {
      const digit = Math.floor(arr[i] / exp) % 10;
      output[count[digit] - 1] = arr[i];
      count[digit]--;
    }
    
    for (let i = 0; i < n; i++) {
      arr[i] = output[i];
    }
    
    addStep(arr, {}, `Digit sort complete for position ${Math.log10(exp) + 1}`);
  }

  function bucketSort(arr, addStep) {
    const n = arr.length;
    const max = Math.max(...arr);
    const numBuckets = Math.ceil(Math.sqrt(n));
    const bucketArr = Array.from({ length: numBuckets }, () => []);
    
    addStep(arr, {}, `Bucket Sort - Creating ${numBuckets} buckets`);
    
    // Distribute into buckets
    for (let i = 0; i < n; i++) {
      const bucketIdx = Math.floor((arr[i] / (max + 1)) * numBuckets);
      bucketArr[bucketIdx].push(arr[i]);
      addStep(arr, { active: [i] }, `Placing ${arr[i]} in bucket ${bucketIdx}`, { buckets: bucketArr.map(b => [...b]) });
    }
    
    addStep(arr, {}, 'Distribution complete. Sorting buckets.', { buckets: bucketArr.map(b => [...b]) });
    
    // Sort individual buckets
    for (let i = 0; i < numBuckets; i++) {
      bucketArr[i].sort((a, b) => a - b);
      if (bucketArr[i].length > 0) {
        addStep(arr, {}, `Bucket ${i} sorted: [${bucketArr[i].join(', ')}]`, { buckets: bucketArr.map(b => [...b]) });
      }
    }
    
    // Concatenate
    let idx = 0;
    for (let i = 0; i < numBuckets; i++) {
      for (let j = 0; j < bucketArr[i].length; j++) {
        arr[idx] = bucketArr[i][j];
        idx++;
      }
    }
    
    addStep(arr, { sorted: Array.from({ length: n }, (_, i) => i) }, 'Array is sorted!', { buckets: [] });
  }

  function linearSearch(arr, target, addStep) {
    addStep(arr, {}, `Linear Search - Looking for ${target}`);
    
    let closestIdx = 0;
    let closestDiff = Math.abs(arr[0] - target);
    
    for (let i = 0; i < arr.length; i++) {
      addStep(arr, { active: [i] }, `Checking index ${i}: ${arr[i]}`);
      
      const diff = Math.abs(arr[i] - target);
      if (diff < closestDiff) {
        closestDiff = diff;
        closestIdx = i;
      }
      
      if (arr[i] === target) {
        addStep(arr, { found: [i] }, `Found ${target} at index ${i}!`);
        return;
      }
    }
    
    addStep(arr, { closest: [closestIdx] }, 
      `${target} not found. Closest value: ${arr[closestIdx]} at index ${closestIdx}`);
  }

  function binarySearch(arr, target, addStep) {
    addStep(arr, {}, `Binary Search - Looking for ${target} in sorted array`);
    
    let low = 0, high = arr.length - 1;
    let lastMid = 0;
    
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      lastMid = mid;
      addStep(arr, { low: [low], high: [high], mid: [mid] }, 
        `low=${low}, mid=${mid}, high=${high}. Checking ${arr[mid]}`);
      
      if (arr[mid] === target) {
        addStep(arr, { found: [mid] }, `Found ${target} at index ${mid}!`);
        return;
      } else if (arr[mid] < target) {
        addStep(arr, { low: [low], high: [high], mid: [mid] }, 
          `${arr[mid]} < ${target}, searching right half`);
        low = mid + 1;
      } else {
        addStep(arr, { low: [low], high: [high], mid: [mid] }, 
          `${arr[mid]} > ${target}, searching left half`);
        high = mid - 1;
      }
    }
    
    // Find the closest element
    let closestIdx = 0;
    let closestDiff = Infinity;
    for (let i = 0; i < arr.length; i++) {
      const diff = Math.abs(arr[i] - target);
      if (diff < closestDiff) {
        closestDiff = diff;
        closestIdx = i;
      }
    }
    
    addStep(arr, { closest: [closestIdx] }, 
      `${target} not found. Closest value: ${arr[closestIdx]} at index ${closestIdx}`);
  }

  // Playback controls
  useEffect(() => {
    if (isPlaying && currentStep < steps.length - 1) {
      playIntervalRef.current = setTimeout(() => {
        setCurrentStep(prev => prev + 1);
      }, speed);
    } else if (currentStep >= steps.length - 1) {
      setIsPlaying(false);
    }
    
    return () => clearTimeout(playIntervalRef.current);
  }, [isPlaying, currentStep, steps.length, speed]);

  // Update buckets from current step
  useEffect(() => {
    if (steps[currentStep]?.buckets) {
      setBuckets(steps[currentStep].buckets);
    }
  }, [currentStep, steps]);

  const handlePlay = () => {
    if (steps.length === 0) {
      generateSteps();
    }
    setIsPlaying(true);
  };

  const handlePause = () => setIsPlaying(false);

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStep(0);
  };

  const handleStepForward = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleStepBackward = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  // Handle manual target input
  const handleManualTargetSet = () => {
    const target = parseInt(manualTarget);
    if (!isNaN(target)) {
      setSearchTarget(target);
      setSteps([]);
      setCurrentStep(0);
    }
  };

  const currentStepData = steps[currentStep];
  const displayArray = currentStepData?.array || array;

  const getBarColor = (index) => {
    if (!currentStepData?.highlights) return COLORS.default;
    const h = currentStepData.highlights;
    
    if (h.found?.includes(index)) return COLORS.found;
    if (h.closest?.includes(index)) return COLORS.closest;
    if (h.notFound?.includes(index)) return COLORS.notFound;
    if (h.swapping?.includes(index)) return COLORS.swapping;
    if (h.comparing?.includes(index)) return COLORS.comparing;
    if (h.sorted?.includes(index)) return COLORS.sorted;
    if (h.pivot?.includes(index)) return COLORS.pivot;
    if (h.active?.includes(index)) return COLORS.active;
    if (h.mid?.includes(index)) return COLORS.mid;
    if (h.low?.includes(index)) return COLORS.low;
    if (h.high?.includes(index)) return COLORS.high;
    
    return COLORS.default;
  };

  const algoInfo = ALGORITHM_INFO[selectedAlgorithm];

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-neutral-800 tracking-tight">Algorithm Visualizer</h2>
          <p className="text-neutral-400 mt-1 text-sm">Step-by-step algorithm visualization</p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-2">
        {/* Left Panel - Algorithm Selector */}
        <div className="col-span-3 space-y-2">
          {/* Category Tabs */}
          <div className="card p-3">
            <div className="flex p-1 bg-neutral-100 rounded-xl mb-2">
              {['sorting', 'searching'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setCategory(cat);
                    setSelectedAlgorithm(ALGORITHMS[cat][0].id);
                    setSteps([]);
                    setCurrentStep(0);
                  }}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                    category === cat
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-700'
                  }`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              {ALGORITHMS[category].map((algo) => (
                <motion.button
                  key={algo.id}
                  whileHover={{ scale: 1.005 }}
                  whileTap={{ scale: 0.995 }}
                  onClick={() => {
                    setSelectedAlgorithm(algo.id);
                    setSteps([]);
                    setCurrentStep(0);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all duration-150 ${
                    selectedAlgorithm === algo.id
                      ? 'bg-neutral-900 text-white shadow-sm'
                      : 'hover:bg-neutral-50 text-neutral-600'
                  }`}
                >
                  {algo.name}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Array Controls */}
          <div className="card p-3">
            <h3 className="text-sm font-semibold text-neutral-800 tracking-tight mb-2">Array Settings</h3>
            
            <div className="space-y-2">
              <div>
                <label className="flex items-center justify-between text-xs text-neutral-500 mb-2">
                  <span>Size</span>
                  <span className="font-mono text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded">{arraySize}</span>
                </label>
                <input
                  type="range"
                  min="5"
                  max="30"
                  value={arraySize}
                  onChange={(e) => setArraySize(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-neutral-900"
                />
              </div>

              <div>
                <label className="flex items-center justify-between text-xs text-neutral-500 mb-2">
                  <span>Speed</span>
                  <span className="font-mono text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded">{speed}ms</span>
                </label>
                <input
                  type="range"
                  min="50"
                  max="1000"
                  step="50"
                  value={speed}
                  onChange={(e) => setSpeed(parseInt(e.target.value))}
                  className="w-full h-1 bg-neutral-200 rounded-full appearance-none cursor-pointer accent-neutral-900"
                />
              </div>

              {/* Custom Array Input */}
              <div className="space-y-1">
                <label className="block text-xs text-neutral-500">
                  Custom Array
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customArrayInput}
                    onChange={(e) => setCustomArrayInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleCustomArrayInput()}
                    placeholder="e.g., 5, 2, 8, 1, 9"
                    className="flex-1 px-3 py-2 text-sm border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-300 transition-all duration-150 hover:border-neutral-300"
                  />
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCustomArrayInput}
                    className="px-4 py-2 text-sm bg-neutral-900 text-white rounded-xl hover:bg-neutral-800 transition-colors duration-150 shadow-sm"
                  >
                    Set
                  </motion.button>
                </div>
                <p className="text-[11px] text-neutral-400">
                  Comma or space separated
                </p>
                {inputError && (
                  <p className="text-[11px] text-[#ff3b30]">{inputError}</p>
                )}
              </div>

              {category === 'searching' && (
                <div className="space-y-1 pt-2 border-t border-neutral-100">
                  <label className="flex items-center justify-between text-xs text-neutral-500">
                    <span>Search Target</span>
                    <span className="font-mono text-neutral-800 bg-[#007aff]/10 text-[#007aff] px-2 py-0.5 rounded">{searchTarget}</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={manualTarget}
                      onChange={(e) => setManualTarget(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleManualTargetSet()}
                      placeholder="Enter target"
                      className="flex-1 px-3 py-2 text-sm border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-300 transition-all duration-150 hover:border-neutral-300"
                    />
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleManualTargetSet}
                      className="px-4 py-2 text-sm bg-neutral-900 text-white rounded-xl hover:bg-neutral-800 transition-colors duration-150 shadow-sm"
                    >
                      Set
                    </motion.button>
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    <span className="text-[#34c759]">●</span> Found · <span className="text-[#ff9f0a]">●</span> Closest
                  </p>
                </div>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={generateArray}
                className="btn btn-secondary w-full"
              >
                Generate Random Array
              </motion.button>
            </div>
          </div>
        </div>

        {/* Center - Visualization */}
        <div className="col-span-9 space-y-4">
          {/* Visualization Canvas */}
          <div className="card min-h-[350px] relative p-3">
            <div className="flex items-end justify-center h-64 gap-1 px-2">
              {displayArray.map((value, index) => (
                <motion.div
                  key={index}
                  layout
                  className={`${getBarColor(index)} rounded-t transition-colors duration-200`}
                  style={{
                    height: `${(value / Math.max(...displayArray)) * 100}%`,
                    width: `${Math.max(100 / displayArray.length - 1, 8)}%`,
                    minWidth: '8px',
                  }}
                >
                  {displayArray.length <= 20 && (
                    <div className="text-xs text-center text-neutral-700 -mt-5 font-mono">
                      {value}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Bucket visualization for bucket sort */}
            {buckets.length > 0 && (
              <div className="mt-6 pt-4 border-t border-neutral-100">
                <div className="text-xs text-neutral-400 uppercase tracking-wide mb-2">Buckets:</div>
                <div className="flex gap-2 flex-wrap">
                  {buckets.map((bucket, idx) => (
                    <div key={idx} className="bg-[#5ac8fa]/10 border border-[#5ac8fa]/20 rounded-xl p-2.5 min-w-[60px]">
                      <div className="text-[10px] text-[#007aff] uppercase mb-1">B{idx}</div>
                      <div className="text-xs font-mono text-neutral-600">{bucket.join(', ') || '—'}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step description */}
            <div className="absolute bottom-2 left-2 right-2">
              <div className="bg-white/80 backdrop-blur-sm border border-neutral-100 rounded-xl px-3 py-2 text-sm text-neutral-600 shadow-sm">
                {currentStepData?.description || 'Click Play or Step to start visualization'}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="card p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleStepBackward}
                  disabled={currentStep === 0}
                  className="p-2.5 rounded-xl bg-neutral-50 hover:bg-neutral-100 disabled:opacity-40 transition-all duration-150 border border-neutral-100"
                >
                  <svg className="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </motion.button>

                {isPlaying ? (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handlePause}
                    className="w-11 h-11 rounded-xl bg-neutral-900 text-white hover:bg-neutral-800 shadow-sm flex items-center justify-center transition-all duration-150"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6" />
                    </svg>
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handlePlay}
                    className="w-11 h-11 rounded-xl bg-neutral-900 text-white hover:bg-neutral-800 shadow-sm flex items-center justify-center transition-all duration-150"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    </svg>
                  </motion.button>
                )}

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleStepForward}
                  disabled={currentStep >= steps.length - 1}
                  className="p-2.5 rounded-xl bg-neutral-50 hover:bg-neutral-100 disabled:opacity-40 transition-all duration-150 border border-neutral-100"
                >
                  <svg className="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleReset}
                  className="p-2.5 rounded-xl bg-neutral-50 hover:bg-neutral-100 transition-all duration-150 border border-neutral-100"
                >
                  <svg className="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </motion.button>
              </div>

              <div className="text-sm text-neutral-400 font-mono">
                <span className="text-neutral-600">{currentStep + 1}</span> / {steps.length || 1}
              </div>

              {/* Color Legend */}
              <div className="flex items-center gap-2 text-[11px] bg-neutral-50 rounded-xl px-2 py-1">
                {category === 'sorting' ? (
                  <>
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2.5 h-2.5 rounded ${COLORS.comparing}`}></div>
                      <span className="text-neutral-500">Compare</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2.5 h-2.5 rounded ${COLORS.swapping}`}></div>
                      <span className="text-neutral-500">Swap</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2.5 h-2.5 rounded ${COLORS.sorted}`}></div>
                      <span className="text-neutral-500">Sorted</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2.5 h-2.5 rounded ${COLORS.active}`}></div>
                      <span className="text-neutral-500">Checking</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2.5 h-2.5 rounded ${COLORS.found}`}></div>
                      <span className="text-neutral-500">Found</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2.5 h-2.5 rounded ${COLORS.closest}`}></div>
                      <span className="text-neutral-500">Closest</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Learning Section - Now directly below controls */}
          <div className="card p-3">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-10 h-10 rounded-xl bg-neutral-900 flex items-center justify-center shadow-sm">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-neutral-800 tracking-tight">{algoInfo.name}</h2>
                <p className="text-neutral-400 text-sm">Learn how this algorithm works</p>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-2">
              {/* Left Column - How It Works */}
              <div className="col-span-7 space-y-2">
                <div>
                  <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">How It Works</h3>
                  <div className="text-sm text-neutral-600 whitespace-pre-line leading-relaxed bg-neutral-50 rounded-xl p-3">
                    {algoInfo.howItWorks}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">Pseudocode</h3>
                  <pre className="text-sm font-mono bg-neutral-900 text-[#34c759] rounded-xl p-3 overflow-x-auto">
                    {algoInfo.pseudocode}
                  </pre>
                </div>
              </div>

              {/* Right Column - Properties & Complexity */}
              <div className="col-span-5 space-y-2">
                {/* Complexity */}
                <div>
                  <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">Complexity Analysis</h3>
                  <div className="bg-neutral-50 rounded-xl p-3 space-y-2">
                    <div>
                      <div className="text-[11px] text-neutral-400 uppercase tracking-wide mb-2">Time Complexity</div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="text-center p-2.5 bg-white rounded-xl border border-neutral-100">
                          <div className="text-[10px] text-neutral-400 uppercase tracking-wide">Best</div>
                          <div className="font-mono text-sm text-[#34c759]">{algoInfo.timeComplexity.best}</div>
                        </div>
                        <div className="text-center p-2.5 bg-white rounded-xl border border-neutral-100">
                          <div className="text-[10px] text-neutral-400 uppercase tracking-wide">Avg</div>
                          <div className="font-mono text-sm text-[#ff9f0a]">{algoInfo.timeComplexity.average}</div>
                        </div>
                        <div className="text-center p-2.5 bg-white rounded-xl border border-neutral-100">
                          <div className="text-[10px] text-neutral-400 uppercase tracking-wide">Worst</div>
                          <div className="font-mono text-sm text-[#ff3b30]">{algoInfo.timeComplexity.worst}</div>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-neutral-200">
                      <span className="text-sm text-neutral-500">Space Complexity</span>
                      <span className="font-mono text-sm text-neutral-800">{algoInfo.spaceComplexity}</span>
                    </div>
                  </div>
                </div>

                {/* Properties */}
                <div>
                  <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">Properties</h3>
                  <div className="bg-neutral-50 rounded-xl p-3 space-y-1">
                    {algoInfo.stable !== null && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-neutral-500">Stable</span>
                        <span className={`text-sm font-medium ${algoInfo.stable ? 'text-[#34c759]' : 'text-neutral-400'}`}>
                          {algoInfo.stable ? '✓ Yes' : '✗ No'}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-neutral-500">In-place</span>
                      <span className={`text-sm font-medium ${algoInfo.inPlace ? 'text-[#34c759]' : 'text-neutral-400'}`}>
                        {algoInfo.inPlace ? '✓ Yes' : '✗ No'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* When to Use */}
                <div>
                  <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">When to Use</h3>
                  <div className="bg-[#007aff]/5 border border-[#007aff]/10 rounded-xl p-3">
                    <p className="text-sm text-[#007aff]">{algoInfo.whenToUse}</p>
                  </div>
                </div>

                {/* Advantages & Disadvantages */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <h3 className="text-xs font-semibold text-[#34c759] uppercase tracking-wide mb-2">Advantages</h3>
                    <ul className="space-y-1">
                      {algoInfo.advantages.map((adv, i) => (
                        <li key={i} className="text-[11px] text-neutral-500 flex items-start gap-1.5">
                          <span className="text-[#34c759] mt-0.5">✓</span>
                          {adv}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-[#ff3b30] uppercase tracking-wide mb-2">Disadvantages</h3>
                    <ul className="space-y-1">
                      {algoInfo.disadvantages.map((dis, i) => (
                        <li key={i} className="text-[11px] text-neutral-500 flex items-start gap-1.5">
                          <span className="text-[#ff3b30] mt-0.5">✗</span>
                          {dis}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AlgorithmVisualizer;
