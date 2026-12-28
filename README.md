# splitbill

Divides a restaurant bill between friends.

```
$ splitbill 84.50 --people 3
Person 1: €28.17
Person 2: €28.17
Person 3: €28.16
```

Write the amount in euros with a dot, such as `84.50`. If it doesn't divide
evenly, the first people pay one cent more, so the parts always add up to the
total.

## Get the `splitbill` command on your computer

You need [Node.js](https://nodejs.org/) 24 and [Git](https://git-scm.com/).
There are no packages to install. Open a terminal and type:

```
git clone https://github.com/phamviet/test-coding-agent.git
cd test-coding-agent
npm link
```

Then try `splitbill 84.50 --people 3`. Keep the folder: the command runs from it.

If `npm link` says you don't have permission (`EACCES`), type this instead, in
the same folder. It asks for your computer password:

```
sudo npm link
```

To remove the command again, type `npm uninstall -g splitbill`.

## Run the tests

```
npm test
```
