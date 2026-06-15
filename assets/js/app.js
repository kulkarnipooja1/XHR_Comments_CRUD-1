
const cl = console.log;
const spinner = document.getElementById('spinner');

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const COMMENT_URL = `${BASE_URL}/comments`;

const commentForm = document.getElementById('commentForm');

const nameControl = document.getElementById('name');
const emailControl = document.getElementById('email');
const bodyControl = document.getElementById('body');

const addCommentBtn = document.getElementById('addCommentBtn');
const updateCommentBtn = document.getElementById('updateCommentBtn');

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    });
}


function createCommentTableRows(arr) {
    const commentContainer = document.getElementById('commentContainer');

    let result = '';

    arr.forEach(comment => {
        result += `
        <tr id="${comment.id}">
            <td>${comment.id}</td>
            <td>${comment.name}</td>
            <td>${comment.email}</td>
            <td>${comment.body}</td>
            <td>
                <button
                    onclick="onEdit(this)"
                    class="btn btn-sm btn-primary">
                    Edit
                </button>

                <button
                    onclick="onRemove(this)"
                    class="btn btn-sm btn-danger">
                    Remove
                </button>
            </td>
        </tr>`;
    });
    commentContainer.innerHTML = result;
}


function fetchComments() {
    spinner.classList.remove('d-none');
    let xhr = new XMLHttpRequest();
    xhr.open('GET', COMMENT_URL, true);
    xhr.send();
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let data = JSON.parse(xhr.response);
            createCommentTableRows(data.reverse());
        } else {
            snackbar('Something went wrong', 'error');
        }
        spinner.classList.add('d-none');
    };
    xhr.onerror = function () {
        spinner.classList.add('d-none');
        snackbar('Network Error', 'error');
    };
}

fetchComments();

function onCommentSubmit(e) {

    e.preventDefault();

    let COMMENT_OBJ = {
        name: nameControl.value,
        email: emailControl.value,
        body: bodyControl.value
    };

    let xhr = new XMLHttpRequest();
    xhr.open('POST', COMMENT_URL);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.send(JSON.stringify(COMMENT_OBJ));
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response);
            let row = document.createElement('tr');

            row.id = res.id;

            row.innerHTML = `
                <td>${res.id}</td>
                <td>${COMMENT_OBJ.name}</td>
                <td>${COMMENT_OBJ.email}</td>
                <td>${COMMENT_OBJ.body}</td>
                <td>
                    <button
                        onclick="onEdit(this)"
                        class="btn btn-sm btn-primary">
                        Edit
                    </button>

                    <button
                        onclick="onRemove(this)"
                        class="btn btn-sm btn-danger">
                        Remove
                    </button>
                </td>`;

            document.getElementById('commentContainer').prepend(row);
            commentForm.reset();
            snackbar('Comment Added Successfully', 'success');
        }
    };
}

function onEdit(ele) {

    let EDIT_ID = ele.closest('tr').id;
    localStorage.setItem('EDIT_ID', EDIT_ID);
    let EDIT_URL = `${COMMENT_URL}/${EDIT_ID}`;
    let xhr = new XMLHttpRequest();
    xhr.open('GET', EDIT_URL);
    xhr.send();
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {

            let res = JSON.parse(xhr.response);

            nameControl.value = res.name;
            emailControl.value = res.email;
            bodyControl.value = res.body;

            addCommentBtn.classList.add('d-none');
            updateCommentBtn.classList.remove('d-none');
        }
    };
}


function onCommentUpdate() {

    let UPDATE_ID = localStorage.getItem('EDIT_ID');
    let UPDATE_URL = `${COMMENT_URL}/${UPDATE_ID}`;

    let UPDATE_OBJ = {
        name: nameControl.value,
        email: emailControl.value,
        body: bodyControl.value
    };
    spinner.classList.remove('d-none');

    let xhr = new XMLHttpRequest();
    xhr.open('PATCH', UPDATE_URL);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.send(JSON.stringify(UPDATE_OBJ));
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {

            let row = document.getElementById(UPDATE_ID);
            row.children[1].innerText = UPDATE_OBJ.name;
            row.children[2].innerText = UPDATE_OBJ.email;
            row.children[3].innerText = UPDATE_OBJ.body;

            commentForm.reset();
            addCommentBtn.classList.remove('d-none');
            updateCommentBtn.classList.add('d-none');
		
            snackbar('Comment Updated Successfully', 'success');
        } else {
            snackbar('Something went wrong', 'error');
        }
        spinner.classList.add('d-none');
    };
}

function onRemove(ele) {

    let REMOVE_ID = ele.closest('tr').id;

    Swal.fire({
        title: 'Are you sure?',
        text: 'Do you want to remove this comment?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Remove',
        cancelButtonText: 'Cancel'
    }).then(result => {

        if (result.isConfirmed) {
            spinner.classList.remove('d-none');
            let REMOVE_URL = `${COMMENT_URL}/${REMOVE_ID}`;
			
            let xhr = new XMLHttpRequest();
            xhr.open('DELETE', REMOVE_URL);
            xhr.send();
            xhr.onload = function () {
                if (xhr.status >= 200 && xhr.status <= 299) {
                    ele.closest('tr').remove();
                    snackbar('Comment Removed Successfully','success');
                } else {
                    snackbar('Something went wrong', 'error');
                }
                spinner.classList.add('d-none');
            };

            xhr.onerror = function () {
                spinner.classList.add('d-none');
                snackbar('Network Error', 'error');
            };
        }
    });
}

commentForm.addEventListener('submit',onCommentSubmit);
updateCommentBtn.addEventListener('click', onCommentUpdate);

