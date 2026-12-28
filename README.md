# splitbill

Divides a restaurant bill between friends.

```
$ splitbill 84.50 --people 3
Person 1: €28.17
Person 2: €28.17
Person 3: €28.16
```

To add a tip, give it as a percentage of the bill. The tip is rounded to the
nearest cent (half a cent goes up) and split along with the bill:

```
$ splitbill 84.50 --people 3 --tip 10
Person 1: €30.99
Person 2: €30.98
Person 3: €30.98
```

Write the amount in euros with a dot or a comma, such as `84.50` or `84,50`,
and without a separator for thousands: `1084,50`, not `1.084,50`. If it doesn't
divide evenly, the first people pay one cent more, so the parts always add up to
the total.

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
