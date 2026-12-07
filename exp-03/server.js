const fs = require('fs');
// 1.create file
fs.writeFileSync('student.txt','welcome to fsd');

console.log('file created successfully');

//2.read file
let data = fs.readFileSync('student.txt','utf-8');

console.log('file Content:',data);

//3.append file
fs.appendFileSync('student.txt','\n node.js file system ops');

console.log('data appended successfully');

//4.read file
data = fs.readFileSync('student.txt','utf-8');

console.log('file Content:',data);

//5.rename file
fs.renameSync('student.txt','student1.txt');

console.log('file renamed successfully');

//6.check whether the file exits
if(fs.existsSync('student1.txt')) {
    console.log('file exists');
}
else {
    console.log('file does not exist');
}

//7.delete file
fs.unlinkSync('student1.txt');

console.log('file deleted successfully');
