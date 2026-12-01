// ---------- 1. DATA ----------
// No server. All data lives in these variables and resets on refresh.

var HOUR = 60 * 60 * 1000;

var users = [
  { id: 1, name: "Ayesha Khan", username: "ayesha", password: "1234", email: "ayesha@mail.com", city: "Islamabad", picture: "https://www.w3schools.com/howto/img_avatar.png", lastLogin: Date.now() - 1 * HOUR,  friends: [2, 3, 4], ignoreList: [] },
  { id: 2, name: "Bilal Ahmed", username: "bilal",  password: "1234", email: "bilal@mail.com",  city: "Lahore",    picture: "https://www.w3schools.com/howto/img_avatar.png", lastLogin: Date.now() - 5 * HOUR,  friends: [1, 3],    ignoreList: [] },
  { id: 3, name: "Hira Malik",  username: "hira",   password: "1234", email: "hira@mail.com",   city: "Karachi",   picture: "https://www.w3schools.com/howto/img_avatar.png", lastLogin: Date.now() - 26 * HOUR, friends: [1, 2],    ignoreList: [] },
  { id: 4, name: "Shadan Raza", username: "shadan", password: "1234", email: "shadan@mail.com", city: "Kohat",     picture: "https://www.w3schools.com/howto/img_avatar.png", lastLogin: Date.now() - 48 * HOUR, friends: [1],       ignoreList: [] },
  { id: 5, name: "Sara Iqbal",  username: "sara",   password: "1234", email: "sara@mail.com",   city: "Peshawar",  picture: "https://www.w3schools.com/howto/img_avatar.png", lastLogin: Date.now() - 72 * HOUR, friends: [],        ignoreList: [1] }
];

// sharedWith = friends who can see the post, likedBy / dislikedBy = ids of voters
var posts = [
  { id: 1, userId: 2, text: "Just finished my web development lab!",     sharedWith: [1, 3],    likedBy: [1],    dislikedBy: [] },
  { id: 2, userId: 3, text: "Anyone up for a study group tomorrow?",     sharedWith: [1, 2],    likedBy: [2],    dislikedBy: [] },
  { id: 3, userId: 4, text: "Cricket match this Friday, who is coming?", sharedWith: [1],       likedBy: [3],     dislikedBy: [3] },
  { id: 4, userId: 2, text: "Learning Bootstrap, it is fun.",            sharedWith: [1, 3],    likedBy: [],     dislikedBy: [3] },
  { id: 5, userId: 1, text: "Hello everyone, welcome to ConnecFriend!",  sharedWith: [2, 3, 4], likedBy: [2, 3], dislikedBy: [] },
  { id: 6, userId: 3, text: "Assignment due soon, good luck all.",       sharedWith: [1, 2],    likedBy: [],     dislikedBy: [] }
];

var invites = [];   // { from: userId, to: userId }
var ratings = [];   // { from: userId, to: userId, value: 1, 2 or 3 }
var messages = [
  { from: 2, to: 1, text: "Hi Ayesha, are you free today?" },
  { from: 1, to: 2, text: "Yes, tell me." }
];

var currentUser = null;


// ---------- 2. HELPER FUNCTIONS ----------

function contains(list, value) {
  for (var i = 0; i < list.length; i++) {
    if (list[i] == value) {
      return true;
    }
  }
  return false;
}

// builds a new list without the value
function removeValue(list, value) {
  var newList = [];
  for (var i = 0; i < list.length; i++) {
    if (list[i] != value) {
      newList.push(list[i]);
    }
  }
  return newList;
}

function findUser(id) {
  for (var i = 0; i < users.length; i++) {
    if (users[i].id == id) {
      return users[i];
    }
  }
  return null;
}

function findPost(id) {
  for (var i = 0; i < posts.length; i++) {
    if (posts[i].id == id) {
      return posts[i];
    }
  }
  return null;
}

// time since a login, for example "5 hours ago"
function timeText(time) {
  var minutes = Math.floor((Date.now() - time) / 60000);
  var hours = Math.floor(minutes / 60);
  var days = Math.floor(hours / 24);

  if (minutes < 1) {
    return "just now";
  } else if (minutes < 60) {
    return minutes + " min ago";
  } else if (hours < 24) {
    if (hours == 1) {
      return "1 hour ago";
    }
    return hours + " hours ago";
  } else {
    if (days == 1) {
      return "1 day ago";
    }
    return days + " days ago";
  }
}

// makes typed text safe to show: "<" can not start a tag, a new line becomes <br>
function showText(text) {
  text = text.split("<").join("&lt;");
  text = text.split("\n").join("<br>");
  return text;
}

// friends of a user, latest login first (bubble sort)
function sortedFriends(user) {
  var list = [];
  for (var i = 0; i < user.friends.length; i++) {
    list.push(findUser(user.friends[i]));
  }
  for (var a = 0; a < list.length; a++) {
    for (var b = 0; b < list.length - 1; b++) {
      if (list[b].lastLogin < list[b + 1].lastLogin) {
        var temp = list[b];
        list[b] = list[b + 1];
        list[b + 1] = temp;
      }
    }
  }
  return list;
}

function hasInvite(from, to) {
  for (var i = 0; i < invites.length; i++) {
    if (invites[i].from == from && invites[i].to == to) {
      return true;
    }
  }
  return false;
}

function removeInvite(from, to) {
  var newList = [];
  for (var i = 0; i < invites.length; i++) {
    if (invites[i].from != from || invites[i].to != to) {
      newList.push(invites[i]);
    }
  }
  invites = newList;
}


// builds a round profile picture (Bootstrap classes only)
function avatar(user, size, spacing) {
  return '<img src="' + user.picture + '" alt="' + user.name + '" width="' + size + '" height="' + size + '" class="rounded-circle border border-3 border-primary-subtle object-fit-cover ' + spacing + '">';
}

var navClass = "nav-link btn btn-link text-decoration-none rounded-pill px-3 py-2 mx-1";


// ---------- 3. SHOWING PAGES ----------

function hideAll() {
  document.getElementById("login-section").style.display = "none";
  document.getElementById("home-section").style.display = "none";
  document.getElementById("people-section").style.display = "none";
  document.getElementById("profile-section").style.display = "none";
  document.getElementById("messages-section").style.display = "none";
}

// highlights the current page in the navbar
function setActiveNav(page) {
  var pages = ["home", "people", "profile", "messages"];
  for (var i = 0; i < pages.length; i++) {
    var button = document.getElementById("nav-" + pages[i]);
    if (pages[i] == page) {
      button.className = navClass + " active";
    } else {
      button.className = navClass;
    }
  }
}

function showLogin() {
  hideAll();
  document.getElementById("login-section").style.display = "block";
  document.getElementById("nav-box").style.display = "none";
}

function showHome() {
  hideAll();
  document.getElementById("home-section").style.display = "block";
  document.getElementById("nav-box").style.display = "block";
  setActiveNav("home");
  loadHomeSidebar();
  loadShareFriends();
  loadFeed();
}

function showPeople() {
  hideAll();
  document.getElementById("people-section").style.display = "block";
  document.getElementById("nav-box").style.display = "block";
  setActiveNav("people");
  document.getElementById("people-feedback").style.display = "none";
  loadPeople();
}

function showProfile() {
  hideAll();
  document.getElementById("profile-section").style.display = "block";
  document.getElementById("nav-box").style.display = "block";
  setActiveNav("profile");
  loadProfile();
}

function showMessages() {
  hideAll();
  document.getElementById("messages-section").style.display = "block";
  document.getElementById("nav-box").style.display = "block";
  setActiveNav("messages");
  loadMessageUsers();
  loadMessages();
}

function logout() {
  currentUser = null;
  sessionStorage.removeItem("userId");
  showLogin();
}


// ---------- 4. LOGIN AND ENTER KEY ----------

function login() {
  var typedUsername = document.getElementById("username").value;
  var typedPassword = document.getElementById("password").value;
  var errorBox = document.getElementById("login-error");

  if (typedUsername == "" || typedPassword == "") {
    errorBox.innerHTML = "Please enter username and password";
    errorBox.style.display = "block";
  } else {
    var foundUser = null;
    for (var i = 0; i < users.length; i++) {
      if (users[i].username == typedUsername && users[i].password == typedPassword) {
        foundUser = users[i];
      }
    }

    if (foundUser == null) {
      errorBox.innerHTML = "Wrong username or password";
      errorBox.style.display = "block";
    } else {
      foundUser.lastLogin = Date.now();
      currentUser = foundUser;
      sessionStorage.setItem("userId", foundUser.id);   // keeps login after refresh (this tab only)
      errorBox.style.display = "none";
      document.getElementById("username").value = "";
      document.getElementById("password").value = "";
      showHome();
    }
  }
}

// Enter = do the action. Shift+Enter = normal new line in a textarea
function enterPressed(event, action) {
  if (event.key == "Enter" && event.shiftKey == false) {
    event.preventDefault();
    if (action == "login") {
      login();
    } else if (action == "post") {
      shareFromEnter();
    } else if (action == "message") {
      sendMessage();
    }
  }
}


// ---------- 5. HOME: SIDEBAR AND SHARING NEWS ----------

function loadHomeSidebar() {
  var profile = "";
  profile = profile + '<div class="home-profile-cover"></div>';
  profile = profile + '<div class="card-body text-center pt-0">';
  profile = profile + '<img src="' + currentUser.picture + '" alt="' + currentUser.name + '" width="82" height="82" class="home-avatar rounded-circle border border-4 border-white object-fit-cover">';
  profile = profile + '<h2 class="h5 mt-2 mb-1">' + currentUser.name + '</h2>';
  profile = profile + '<p class="small text-muted mb-3">@' + currentUser.username + ' · ' + currentUser.city + '</p>';
  profile = profile + '<button type="button" class="btn btn-sm btn-light w-100" onclick="showProfile()">View your profile</button>';
  profile = profile + '</div>';
  document.getElementById("home-profile-card").innerHTML = profile;

  // friends, latest login first
  var friends = sortedFriends(currentUser);
  var html = "";
  for (var i = 0; i < friends.length; i++) {
    var line = "";
    if (i > 0) {
      line = " border-top";
    }
    html = html + '<div class="d-flex align-items-center gap-2 py-2 text-start' + line + '">';
    html = html + avatar(friends[i], 40, "");
    html = html + '<div><strong>' + friends[i].name + '</strong><br><small class="text-muted">Last login ' + timeText(friends[i].lastLogin) + '</small></div>';
    html = html + '</div>';
  }

  if (html == "") {
    html = '<p class="small text-muted mb-0">Your circle is just getting started.</p>';
  }
  document.getElementById("home-friends").innerHTML = html;
}

// One checkbox for each friend
function loadShareFriends() {
  var friends = sortedFriends(currentUser);
  var html = "";
  for (var i = 0; i < friends.length; i++) {
    html = html + '<div class="d-flex align-items-center gap-2 border rounded-pill bg-light px-3 py-1">';
    html = html + '<input class="form-check-input mt-0" type="checkbox" id="friend-check-' + friends[i].id + '">';
    html = html + '<label class="form-check-label" for="friend-check-' + friends[i].id + '">' + friends[i].name + '</label>';
    html = html + '</div>';
  }

  if (html == "") {
    html = '<p class="text-muted">You have no friends yet.</p>';
  }
  document.getElementById("share-friends").innerHTML = html;
}

// Enter in the post box: ticked friends if any are ticked, otherwise all friends
function shareFromEnter() {
  var anyTicked = false;
  for (var i = 0; i < currentUser.friends.length; i++) {
    var box = document.getElementById("friend-check-" + currentUser.friends[i]);
    if (box.checked == true) {
      anyTicked = true;
    }
  }

  if (anyTicked) {
    shareNews("some");
  } else {
    shareNews("all");
  }
}

// type is "all" or "some"
function shareNews(type) {
  var text = document.getElementById("news-text").value.trim();
  var errorBox = document.getElementById("news-error");
  var sharedWith = [];
  var errorText = "";

  if (text == "") {
    errorText = "Please write some news first.";
  } else if (currentUser.friends.length == 0) {
    errorText = "You have no friends to share with.";
  } else {
    if (type == "all") {
      for (var i = 0; i < currentUser.friends.length; i++) {
        sharedWith.push(currentUser.friends[i]);
      }
    } else {
      for (var j = 0; j < currentUser.friends.length; j++) {
        var friendId = currentUser.friends[j];
        var box = document.getElementById("friend-check-" + friendId);
        if (box.checked == true) {
          sharedWith.push(friendId);
        }
      }
      if (sharedWith.length == 0) {
        errorText = "Please tick at least one friend.";
      }
    }
  }

  if (errorText != "") {
    errorBox.innerHTML = errorText;
    errorBox.style.display = "block";
  } else {
    posts.push({
      id: posts.length + 1,
      userId: currentUser.id,
      text: text,
      sharedWith: sharedWith,
      likedBy: [],
      dislikedBy: []
    });

    errorBox.style.display = "none";
    document.getElementById("news-text").value = "";
    loadShareFriends();
    loadFeed();
  }
}


// ---------- 6. NEWS FEED, LIKES AND DISLIKES ----------

// Newest post first. I see my own posts and posts shared with me
function loadFeed() {
  var feed = "";
  for (var i = 0; i <= posts.length - 1; i++) {
    var post = posts[i];

    if (post.userId == currentUser.id || contains(post.sharedWith, currentUser.id)) {
      var author = findUser(post.userId);

      var info = '<i class="bi bi-clock me-1"></i>Last login ' + timeText(author.lastLogin);
      if (author.id == currentUser.id) {
        info = '<i class="bi bi-person-check me-1"></i>You';
      }

      var likeStyle = "btn-like";
      if (contains(post.likedBy, currentUser.id)) {
        likeStyle = "btn-like-active";
      }
      var dislikeStyle = "btn-dislike";
      if (contains(post.dislikedBy, currentUser.id)) {
        dislikeStyle = "btn-dislike-active";
      }

      feed = feed + '<article class="card post-card mb-3"><div class="card-body">';
      feed = feed + '<div class="d-flex align-items-center pb-3 border-bottom">';
      feed = feed + avatar(author, 48, "me-3");
      feed = feed + '<div><strong>' + author.name + '</strong><br>';
      feed = feed + '<small class="text-muted">' + info + '</small></div>';
      feed = feed + '<i class="bi bi-three-dots ms-auto text-body-tertiary" aria-hidden="true"></i>';
      feed = feed + '</div>';
      feed = feed + '<p class="pt-3 pb-1 mb-3 text-break">' + showText(post.text) + '</p>';
      feed = feed + '<div class="small text-muted mb-2 pb-2 border-bottom"><i class="bi bi-heart-fill text-coral me-1"></i>' + post.likedBy.length + ' likes <span class="mx-2">·</span>' + post.dislikedBy.length + ' dislikes</div>';
      feed = feed + '<div class="d-flex gap-2">';
      feed = feed + '<button class="btn btn-sm flex-fill py-2 ' + likeStyle + '" onclick="likePost(' + post.id + ')">';
      feed = feed + '<i class="bi bi-heart me-1"></i>Like <span class="fw-bold ms-1">' + post.likedBy.length + '</span></button>';
      feed = feed + '<button class="btn btn-sm flex-fill py-2 ' + dislikeStyle + '" onclick="dislikePost(' + post.id + ')">';
      feed = feed + '<i class="bi bi-hand-thumbs-down me-1"></i>Dislike <span class="fw-bold ms-1">' + post.dislikedBy.length + '</span></button>';
      feed = feed + '</div></div></article>';
    }
  }

  if (feed == "") {
    feed = '<div class="empty-state text-center p-4 bg-white border rounded-4"><i class="bi bi-chat-heart text-coral fs-3"></i><h3 class="h6 mt-2">It’s a little quiet here</h3><p class="small text-muted mb-0">When your friends share an update, it will show up here.</p></div>';
  }
  document.getElementById("feed").innerHTML = feed;
}

// Toggle: click again to take the vote back. Like and dislike can not both stay
function likePost(postId) {
  var post = findPost(postId);
  if (contains(post.likedBy, currentUser.id)) {
    post.likedBy.push(currentUser.id);
  } else {
    post.likedBy.push(currentUser.id);
    // post.dislikedBy = removeValue(post.dislikedBy, currentUser.id);
  }
  loadFeed();
}

function dislikePost(postId) {
  var post = findPost(postId);
  if (contains(post.dislikedBy, currentUser.id)) {
    post.dislikedBy.push(currentUser.id);
  } else {
    post.dislikedBy.push(currentUser.id);
    // post.likedBy = removeValue(post.likedBy, currentUser.id);
  }
  loadFeed();
}


// ---------- 7. PEOPLE: INVITATIONS AND IGNORE ----------

// type is "success", "info", "warning" or "danger" (the alert colour)
function showPeopleFeedback(message, type) {
  var feedback = document.getElementById("people-feedback");
  feedback.className = "alert alert-" + type + " mb-3 rounded-3";
  feedback.innerHTML = message;
  feedback.style.display = "block";
}

function loadPeople() {
  // friend requests sent to me
  var incoming = "";
  for (var j = 0; j < invites.length; j++) {
    if (invites[j].to == currentUser.id) {
      var sender = findUser(invites[j].from);
      incoming = incoming + '<div class="card border-start border-3 border-coral mb-2"><div class="card-body d-flex align-items-center flex-wrap gap-2">';
      incoming = incoming + avatar(sender, 48, "me-1");
      incoming = incoming + '<div class="me-auto"><strong>' + sender.name + '</strong><br>';
      incoming = incoming + '<small class="text-muted">Would like to connect with you</small></div>';
      incoming = incoming + '<button class="btn btn-primary btn-sm" onclick="acceptInvite(' + sender.id + ')">Accept</button>';
      incoming = incoming + '<button class="btn btn-outline-secondary btn-sm" onclick="declineInvite(' + sender.id + ')">Decline</button>';
      incoming = incoming + '<button class="btn btn-outline-danger btn-sm" onclick="ignoreUser(' + sender.id + ')">Ignore</button>';
      incoming = incoming + '</div></div>';
    }
  }

  var incomingBox = document.getElementById("incoming-invites");
  if (incoming == "") {
    incomingBox.innerHTML = "";
    incomingBox.style.display = "none";
  } else {
    incomingBox.innerHTML = '<h2 class="h5 mb-3">Friend requests</h2>' + incoming;
    incomingBox.style.display = "block";
  }

  // everyone who is not me and not already my friend
  var list = "";
  for (var i = 0; i < users.length; i++) {
    var person = users[i];
    if (person.id != currentUser.id && contains(currentUser.friends, person.id) == false) {
      list = list + '<div class="col"><div class="card person-card h-100"><div class="card-body d-flex align-items-center flex-wrap gap-2">';
      list = list + avatar(person, 50, "me-1");
      list = list + '<div class="me-auto"><strong>' + person.name + '</strong><br>';
      list = list + '<small class="text-muted">' + person.city + '</small></div>';

      if (contains(currentUser.ignoreList, person.id)) {
        list = list + '<span class="badge text-bg-secondary">Ignored</span>';
        list = list + '<button class="btn btn-outline-secondary btn-sm" onclick="unignoreUser(' + person.id + ')">Unignore</button>';
      } else {
        if (hasInvite(currentUser.id, person.id)) {
          list = list + '<button class="btn btn-secondary btn-sm" disabled>Invite sent</button>';
        } else if (hasInvite(person.id, currentUser.id)) {
          list = list + '<span class="badge text-bg-light">Request received</span>';
        } else {
          list = list + '<button class="btn btn-primary btn-sm" onclick="sendInvite(' + person.id + ')">Add friend</button>';
        }
        list = list + '<button class="btn btn-outline-danger btn-sm" onclick="ignoreUser(' + person.id + ')">Ignore</button>';
      }

      list = list + '</div></div></div>';
    }
  }

  if (list == "") {
    list = '<div class="col-12"><p>No one to invite.</p></div>';
  }
  document.getElementById("people-list").innerHTML = list;
}

function sendInvite(personId) {
  var person = findUser(personId);

  if (contains(person.ignoreList, currentUser.id)) {
    // the person has ignored me, so the request cannot be sent
    showPeopleFeedback("A request cannot be sent because " + person.name + " has ignored you.", "danger");
  } else if (contains(currentUser.ignoreList, personId)) {
    showPeopleFeedback("You have ignored " + person.name + ". Unignore them first to send a request.", "warning");
  } else if (hasInvite(currentUser.id, personId)) {
    showPeopleFeedback("You have already sent an invitation to " + person.name + ".", "info");
  } else if (hasInvite(personId, currentUser.id)) {
    showPeopleFeedback(person.name + " has already invited you. Accept the request above to connect.", "info");
  } else {
    invites.push({ from: currentUser.id, to: personId });
    loadPeople();
    showPeopleFeedback("Friend request sent to " + person.name + ".", "success");
  }
}

function acceptInvite(personId) {
  var sender = findUser(personId);
  currentUser.friends.push(personId);
  sender.friends.push(currentUser.id);
  removeInvite(personId, currentUser.id);
  loadPeople();
  showPeopleFeedback("You and " + sender.name + " are now friends.", "success");
}

function declineInvite(personId) {
  removeInvite(personId, currentUser.id);
  loadPeople();
  showPeopleFeedback("Friend request declined.", "info");
}

// Ignore: this person can no longer send me a request
function ignoreUser(personId) {
  var person = findUser(personId);
  currentUser.ignoreList.push(personId);
  removeInvite(personId, currentUser.id);
  loadPeople();
  showPeopleFeedback("You ignored " + person.name + ". They cannot send you requests now.", "success");
}

function unignoreUser(personId) {
  var person = findUser(personId);
  currentUser.ignoreList = removeValue(currentUser.ignoreList, personId);
  loadPeople();
  showPeopleFeedback("You unignored " + person.name + ".", "info");
}


// ---------- 8. PROFILE AND FRIEND RATING ----------

// 1, 2 or 3. Returns 0 if not rated
function getRating(friendId) {
  for (var i = 0; i < ratings.length; i++) {
    if (ratings[i].from == currentUser.id && ratings[i].to == friendId) {
      return ratings[i].value;
    }
  }
  return 0;
}

// a new rating replaces the old one
function rateFriend(friendId, value) {
  var found = false;
  for (var i = 0; i < ratings.length; i++) {
    if (ratings[i].from == currentUser.id && ratings[i].to == friendId) {
      ratings[i].value = value;
      found = true;
    }
  }
  if (found == false) {
    ratings.push({ from: currentUser.id, to: friendId, value: value });
  }
  loadProfile();
}

function ratingButton(friendId, value, iconName, label) {
  var style = "btn-outline-secondary";
  if (getRating(friendId) == value) {
    style = "btn-primary";
  }
  return '<button class="btn ' + style + ' btn-sm me-1" title="' + label + '" onclick="rateFriend(' + friendId + ', ' + value + ')"><i class="bi ' + iconName + '"></i></button>';
}

function loadProfile() {
  var info = "";
  info = info + '<div class="card bg-primary-subtle mb-4"><div class="card-body d-flex align-items-center flex-wrap gap-3">';
  info = info + avatar(currentUser, 120, "");
  info = info + '<div>';
  info = info + '<h2>' + currentUser.name + '</h2>';
  info = info + '<p class="mb-1">Username: ' + currentUser.username + '</p>';
  info = info + '<p class="mb-1">Email: ' + currentUser.email + '</p>';
  info = info + '<p class="mb-0">City: ' + currentUser.city + '</p>';
  info = info + '</div></div></div>';
  document.getElementById("profile-info").innerHTML = info;

  var friends = sortedFriends(currentUser);
  var list = "";
  for (var i = 0; i < friends.length; i++) {
    var friend = friends[i];

    var ratingName = "Not rated";
    if (getRating(friend.id) == 1) {
      ratingName = "Stupid";
    } else if (getRating(friend.id) == 2) {
      ratingName = "Cool";
    } else if (getRating(friend.id) == 3) {
      ratingName = "Trustworthy";
    }

    list = list + '<div class="card friend-card mb-2"><div class="card-body d-flex align-items-center flex-wrap gap-2">';
    list = list + avatar(friend, 50, "me-1");
    list = list + '<div class="me-auto"><strong>' + friend.name + '</strong><br>';
    list = list + '<small class="text-muted">Rating: ' + ratingName + '</small></div>';
    list = list + ratingButton(friend.id, 1, "bi-emoji-frown", "Stupid");
    list = list + ratingButton(friend.id, 2, "bi-emoji-sunglasses", "Cool");
    list = list + ratingButton(friend.id, 3, "bi-shield-check", "Trustworthy");
    list = list + '</div></div>';
  }

  if (list == "") {
    list = "<p>No friends yet.</p>";
  }
  document.getElementById("friends-list").innerHTML = list;
}


// ---------- 9. PRIVATE MESSAGES ----------

// any member except me, not only friends
function loadMessageUsers() {
  var options = "";
  for (var i = 0; i < users.length; i++) {
    if (users[i].id != currentUser.id) {
      options = options + '<option value="' + users[i].id + '">' + users[i].name + '</option>';
    }
  }
  document.getElementById("message-to").innerHTML = options;
}

function sendMessage() {
  var toId = Number(document.getElementById("message-to").value);
  var text = document.getElementById("message-text").value.trim();
  var errorBox = document.getElementById("message-error");

  if (text == "") {
    errorBox.innerHTML = "Please write a message.";
    errorBox.style.display = "block";
  } else {
    messages.push({ from: currentUser.id, to: toId, text: text });
    errorBox.style.display = "none";
    document.getElementById("message-text").value = "";
    loadMessages();
  }
}

// newest first
function loadMessages() {
  var list = "";
  for (var i = messages.length - 1; i >= 0; i--) {
    var m = messages[i];

    if (m.from == currentUser.id) {
      list = list + '<div class="card bg-primary-subtle ms-4 mb-2"><div class="card-body py-3 px-3">';
      list = list + '<small class="text-muted"><i class="bi bi-send me-1"></i>To ' + findUser(m.to).name + '</small>';
      list = list + '<p class="pt-1 mb-0 text-break">' + showText(m.text) + '</p>';
      list = list + '</div></div>';
    } else if (m.to == currentUser.id) {
      list = list + '<div class="card border-start border-3 border-coral me-4 mb-2"><div class="card-body py-3 px-3">';
      list = list + '<small class="text-muted"><i class="bi bi-chat-left-text me-1"></i>From ' + findUser(m.from).name + '</small>';
      list = list + '<p class="pt-1 mb-0 text-break">' + showText(m.text) + '</p>';
      list = list + '</div></div>';
    }
  }

  if (list == "") {
    list = "<p>No messages yet.</p>";
  }
  document.getElementById("messages-list").innerHTML = list;
}


// ---------- 10. START ----------

// after a refresh, stay logged in if this tab had a user
var savedId = sessionStorage.getItem("userId");
if (savedId != null) {
  currentUser = findUser(Number(savedId));
}

if (currentUser == null) {
  showLogin();
} else {
  showHome();
}
