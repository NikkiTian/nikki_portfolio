// Write a function that calculates the average of a list of numbers. Use an array iterator if you can.

// Find a pattern match in a string: create a function that searches a string and find if it contains a pattern eg. 'life' . Make sure its case insensitive

// const my_quote = "The Answer to the Great Question Of Life, the Universe and Everything is Forty-two";
// Start from 2 above but change it: when match found, provide a callback that changes that matched part of the string in some way eg. make it all uppercase or wraps it in quotes
// const my_quote1 = "The Answer to the great Question Of Life, the Universe and Everything is Forty-two";


function average(...numbers) {
    let sum = 0;
    for (let i = 0; i < numbers.length; i++) {
        sum += numbers[i];
    }
    return sum / numbers.length;
}
average(66, 78, 100);

function findPattern(str, pattern) {
    if (str.toLowerCase().includes(pattern.toLowerCase())) {
        return true;
    }
    return false;
}
findPattern("The Answer to the Great Question Of Life, the Universe and Everything is Forty-two", "life");

function findPatternAndAllCaps(str, pattern) {
    if (findPattern(str, pattern)) {
        return str.replaceAll(pattern, pattern.toUpperCase());
    }
    return false;
}
findPatternAndAllCaps("The Answer to the Great Question Of life, the Universe and Everything is Forty-two", "life");