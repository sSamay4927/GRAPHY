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
  const [copiedCode, setCopiedCode] = useState(false);
  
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
  const maxBarValue = displayArray.length > 0 ? Math.max(...displayArray, 1) : 1;

  const handleCopyCode = () => {
    if (!navigator?.clipboard) return;
    navigator.clipboard.writeText(algoInfo.pseudocode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  return (
    <div className="space-y-4">
      {/* Studio Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        {/* Left Config Rail */}
        <aside className="lg:col-span-3 card overflow-hidden divide-y divide-neutral-200/80">
          {/* Category + Algorithm Selector */}
          <div className="p-3.5 space-y-3">
            <div className="grid grid-cols-2 gap-1 p-0.5 bg-neutral-100 rounded-lg border border-neutral-200/60">
              {['sorting', 'searching'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setSelectedAlgorithm(ALGORITHMS[cat][0].id);
                    setSteps([]);
                    setCurrentStep(0);
                  }}
                  className={`py-1.5 px-2.5 rounded-md text-xs font-medium transition-colors ${
                    category === cat
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 mb-1.5">
                {category === 'sorting' ? 'Sorting Algorithms' : 'Searching Algorithms'}
              </div>
              {ALGORITHMS[category].map((algo) => {
                const isSelected = selectedAlgorithm === algo.id;
                const info = ALGORITHM_INFO[algo.id];
                return (
                  <button
                    key={algo.id}
                    type="button"
                    onClick={() => {
                      setSelectedAlgorithm(algo.id);
                      setSteps([]);
                      setCurrentStep(0);
                    }}
                    className={`w-full flex items-center justify-between gap-2 text-left px-3 py-2 rounded-lg text-[13px] transition-colors ${
                      isSelected
                        ? 'bg-neutral-900 text-white font-medium'
                        : 'text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <span className="truncate">{algo.name}</span>
                    <span
                      className={`text-[11px] font-mono shrink-0 ${
                        isSelected ? 'text-neutral-300' : 'text-neutral-400'
                      }`}
                    >
                      {info.timeComplexity.average}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Array & Playback Parameters */}
          <div className="p-3.5 space-y-3.5">
            <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
              Dataset & Speed
            </div>

            <div className="space-y-2.5">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-neutral-600">Array Size</span>
                  <span className="font-mono tabular-nums text-neutral-900 bg-neutral-100 border border-neutral-200/70 px-1.5 py-0.5 rounded text-[11px]">
                    {arraySize}
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  value={arraySize}
                  onChange={(e) => setArraySize(parseInt(e.target.value, 10))}
                  aria-label="Array size"
                  className="w-full h-1.5 bg-neutral-200 rounded-full appearance-none cursor-pointer accent-neutral-900"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-neutral-600">Step Delay</span>
                  <span className="font-mono tabular-nums text-neutral-900 bg-neutral-100 border border-neutral-200/70 px-1.5 py-0.5 rounded text-[11px]">
                    {speed} ms
                  </span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="1000"
                  step="50"
                  value={speed}
                  onChange={(e) => setSpeed(parseInt(e.target.value, 10))}
                  aria-label="Step delay in milliseconds"
                  className="w-full h-1.5 bg-neutral-200 rounded-full appearance-none cursor-pointer accent-neutral-900"
                />
              </div>
            </div>

            {/* Custom Array Input */}
            <div className="space-y-1.5 pt-1">
              <label className="block text-xs text-neutral-600">Custom Array</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={customArrayInput}
                  onChange={(e) => setCustomArrayInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCustomArrayInput()}
                  placeholder="e.g., 5, 2, 8, 1, 9"
                  className="input flex-1 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={handleCustomArrayInput}
                  className="btn btn-primary px-3 py-1.5 text-xs shrink-0"
                >
                  Set
                </button>
              </div>
              <p className="text-[11px] text-neutral-400">Comma or space separated (2–30 items)</p>
              {inputError && <p className="text-[11px] text-[#ff3b30]">{inputError}</p>}
            </div>

            {/* Search Target (only in searching mode) */}
            {category === 'searching' && (
              <div className="space-y-1.5 pt-2.5 border-t border-neutral-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-600">Search Target</span>
                  <span className="font-mono tabular-nums text-[#0071e3] bg-[#0071e3]/10 px-2 py-0.5 rounded text-[11px] font-medium">
                    {searchTarget}
                  </span>
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    value={manualTarget}
                    onChange={(e) => setManualTarget(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleManualTargetSet()}
                    placeholder="Enter target"
                    className="input flex-1 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleManualTargetSet}
                    className="btn btn-primary px-3 py-1.5 text-xs shrink-0"
                  >
                    Set
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={generateArray}
              className="btn btn-secondary w-full text-xs"
            >
              Generate Random Array
            </button>
          </div>
        </aside>

        {/* Right Stage & Documentation */}
        <div className="lg:col-span-9 space-y-3">
          {/* Visualization Stage + Docked Transport Bar */}
          <div className="card overflow-hidden divide-y divide-neutral-200/80">
            {/* Stage Header */}
            <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-neutral-50/50">
              <div className="flex items-center gap-2.5">
                <h2 className="text-sm font-semibold text-neutral-900">{algoInfo.name}</h2>
                <span className="text-xs text-neutral-400">·</span>
                <span className="text-xs font-mono tabular-nums text-neutral-500">
                  {displayArray.length} elements
                </span>
              </div>

              {/* Semantic Legend */}
              <div className="flex items-center gap-3 text-[11px] text-neutral-600">
                {category === 'sorting' ? (
                  <>
                    <span className="flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-sm ${COLORS.comparing}`} />
                      Compare
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-sm ${COLORS.swapping}`} />
                      Swap
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-sm ${COLORS.sorted}`} />
                      Sorted
                    </span>
                  </>
                ) : (
                  <>
                    <span className="flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-sm ${COLORS.active}`} />
                      Checking
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-sm ${COLORS.found}`} />
                      Found
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-sm ${COLORS.closest}`} />
                      Closest
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Array Bar Stage */}
            <div className="p-5 sm:p-6 bg-white">
              <div className="flex items-end justify-center h-64 gap-1.5 pt-6">
                {displayArray.map((value, index) => (
                  <motion.div
                    key={index}
                    layout
                    transition={{ duration: 0.15 }}
                    className={`${getBarColor(index)} rounded-t-[3px] transition-colors duration-150 relative`}
                    style={{
                      height: `${Math.max((value / maxBarValue) * 100, 3)}%`,
                      width: `${Math.max(100 / Math.max(displayArray.length, 1) - 1, 6)}%`,
                      minWidth: '8px',
                    }}
                  >
                    {displayArray.length <= 20 && (
                      <div className="text-[11px] text-center text-neutral-700 -mt-5 font-mono tabular-nums">
                        {value}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Bucket Visualization for Bucket Sort */}
              {buckets.length > 0 && (
                <div className="mt-5 pt-4 border-t border-neutral-100">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 mb-2">
                    Auxiliary Buckets
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {buckets.map((bucket, idx) => (
                      <div
                        key={idx}
                        className="bg-neutral-50 border border-neutral-200/80 rounded-lg px-2.5 py-1.5 min-w-[64px]"
                      >
                        <div className="text-[10px] font-mono text-[#0071e3] mb-0.5">B{idx}</div>
                        <div className="text-xs font-mono tabular-nums text-neutral-700">
                          {bucket.join(', ') || '—'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Docked Step Trace Narration */}
            <div className="px-4 py-2.5 bg-neutral-50/60">
              <p className="text-[13px] text-neutral-700">
                {currentStepData?.description || 'Press Play or Step Forward to start execution.'}
              </p>
            </div>

            {/* Transport Controls Bar */}
            <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleReset}
                  title="Reset"
                  aria-label="Reset"
                  className="w-8 h-8 rounded-lg bg-neutral-100 border border-neutral-200/60 hover:bg-neutral-200/70 text-neutral-700 flex items-center justify-center transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={handleStepBackward}
                  disabled={currentStep === 0}
                  title="Step Back"
                  aria-label="Step Back"
                  className="w-8 h-8 rounded-lg bg-neutral-100 border border-neutral-200/60 hover:bg-neutral-200/70 disabled:opacity-40 disabled:cursor-not-allowed text-neutral-700 flex items-center justify-center transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={isPlaying ? handlePause : handlePlay}
                  className="h-8 px-3.5 rounded-lg bg-neutral-900 text-white hover:bg-neutral-800 flex items-center justify-center gap-1.5 text-xs font-medium transition-colors"
                >
                  {isPlaying ? (
                    <>
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
                      </svg>
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                      <span>Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleStepForward}
                  disabled={steps.length > 0 && currentStep >= steps.length - 1}
                  title="Step Forward"
                  aria-label="Step Forward"
                  className="w-8 h-8 rounded-lg bg-neutral-100 border border-neutral-200/60 hover:bg-neutral-200/70 disabled:opacity-40 disabled:cursor-not-allowed text-neutral-700 flex items-center justify-center transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>

              <div className="text-xs font-mono tabular-nums text-neutral-500">
                Step <span className="text-neutral-900 font-medium">{steps.length > 0 ? currentStep + 1 : 0}</span> / {steps.length}
              </div>
            </div>
          </div>

          {/* Editorial Algorithm Reference */}
          <div className="card overflow-hidden">
            {/* Spec Header + 4-Column Complexity Strip */}
            <div className="p-4 sm:p-5 border-b border-neutral-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">{algoInfo.name}</h3>
                <p className="text-xs text-neutral-500 mt-0.5">{algoInfo.description}</p>
              </div>

              <div className="grid grid-cols-4 border border-neutral-200/80 rounded-lg overflow-hidden divide-x divide-neutral-200/80 bg-neutral-50/70 shrink-0">
                <div className="px-3 py-1.5 text-center">
                  <div className="text-[10px] uppercase tracking-wider text-neutral-400">Best</div>
                  <div className="font-mono text-xs text-[#248a3d] font-medium mt-0.5">
                    {algoInfo.timeComplexity.best}
                  </div>
                </div>
                <div className="px-3 py-1.5 text-center">
                  <div className="text-[10px] uppercase tracking-wider text-neutral-400">Avg</div>
                  <div className="font-mono text-xs text-[#c97a00] font-medium mt-0.5">
                    {algoInfo.timeComplexity.average}
                  </div>
                </div>
                <div className="px-3 py-1.5 text-center">
                  <div className="text-[10px] uppercase tracking-wider text-neutral-400">Worst</div>
                  <div className="font-mono text-xs text-[#d70015] font-medium mt-0.5">
                    {algoInfo.timeComplexity.worst}
                  </div>
                </div>
                <div className="px-3 py-1.5 text-center">
                  <div className="text-[10px] uppercase tracking-wider text-neutral-400">Space</div>
                  <div className="font-mono text-xs text-neutral-800 font-medium mt-0.5">
                    {algoInfo.spaceComplexity}
                  </div>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="grid grid-cols-1 xl:grid-cols-12 divide-y xl:divide-y-0 xl:divide-x divide-neutral-200/80">
              {/* Left: Explanation, Properties, Trade-offs */}
              <div className="xl:col-span-7 p-4 sm:p-5 space-y-5">
                <div>
                  <h4 className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 mb-2">
                    How It Works
                  </h4>
                  <div className="text-[13px] text-neutral-700 whitespace-pre-line leading-relaxed">
                    {algoInfo.howItWorks}
                  </div>
                </div>

                {/* Inline Properties + When to Use */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-neutral-100 text-xs">
                  {algoInfo.stable !== null && (
                    <span className="px-2.5 py-1 rounded-md bg-neutral-100 border border-neutral-200/70 text-neutral-700">
                      Stable:{' '}
                      <span className={algoInfo.stable ? 'text-[#248a3d] font-medium' : 'text-neutral-500'}>
                        {algoInfo.stable ? 'Yes' : 'No'}
                      </span>
                    </span>
                  )}
                  <span className="px-2.5 py-1 rounded-md bg-neutral-100 border border-neutral-200/70 text-neutral-700">
                    In-place:{' '}
                    <span className={algoInfo.inPlace ? 'text-[#248a3d] font-medium' : 'text-neutral-500'}>
                      {algoInfo.inPlace ? 'Yes' : 'No'}
                    </span>
                  </span>
                  <span className="text-neutral-500 pl-1">
                    <strong className="font-medium text-neutral-700">Best for:</strong> {algoInfo.whenToUse}
                  </span>
                </div>

                {/* Advantages & Disadvantages */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-neutral-100">
                  <div>
                    <h4 className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 mb-2">
                      Advantages
                    </h4>
                    <ul className="space-y-1.5 text-xs text-neutral-600">
                      {algoInfo.advantages.map((adv, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#34c759] mt-1.5 shrink-0" />
                          <span>{adv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 mb-2">
                      Trade-offs
                    </h4>
                    <ul className="space-y-1.5 text-xs text-neutral-600">
                      {algoInfo.disadvantages.map((dis, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#ff3b30] mt-1.5 shrink-0" />
                          <span>{dis}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Right: Pseudocode */}
              <div className="xl:col-span-5 p-4 sm:p-5 flex flex-col bg-neutral-50/40">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                    Pseudocode
                  </h4>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="text-[11px] font-medium text-neutral-500 hover:text-neutral-900 transition-colors"
                  >
                    {copiedCode ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="flex-1 text-xs font-mono bg-[#18181b] text-neutral-200 rounded-lg p-4 overflow-x-auto leading-relaxed border border-neutral-800">
                  {algoInfo.pseudocode}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AlgorithmVisualizer;
