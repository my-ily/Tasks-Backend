import express from 'express'

import prisma from '../prismaClient.js'
const router = express.Router()

// Get all todos for logged-in user
router.get('/', async(req, res) => {
    // const getTodos = db.prepare('SELECT * FROM todos WHERE user_id = ?')
    // const todos = getTodos.all(req.userId)

    const todos = await prisma.todo.findMany({
        where:{
            userId:req.userId
        }
    })

    res.json(todos)
})

// Create a new todo
router.post('/',async (req, res) => {
    // accept `task` from client but Prisma model uses `title`
    const { task } = req.body

       const todo = await prisma.todo.create({
        data:{
            title: task,
            userId:req.userId
        }
    })
    // const insertTodo = db.prepare(`INSERT INTO todos (user_id, task) VALUES (?, ?)`)
    // const result = insertTodo.run(req.userId, task)

    res.json(todo)
})

// Update a todo
router.put('/:id', async(req, res) => {
    const { completed } = req.body
    const { id } = req.params

    // Ensure the todo exists and belongs to the authenticated user
    const existing = await prisma.todo.findUnique({ where: { id: parseInt(id) } })
    if (!existing || existing.userId !== req.userId) {
        return res.status(404).send({ message: 'Todo not found' })
    }

    const update = await prisma.todo.update({
        where: { id: parseInt(id) },
        data: { completed: !!completed }
    })

    res.json(update)
})

// Delete a todo
router.delete('/:id',async (req, res) => {
    const { id } = req.params
    const userId = req.userId
  
   // Verify ownership first
   const existing = await prisma.todo.findUnique({ where: { id: parseInt(id) } })
   if (!existing || existing.userId !== userId) {
       return res.status(404).send({ message: 'Todo not found' })
   }

   await prisma.todo.delete({ where: { id: parseInt(id) } })
   res.send({ message: "Todo deleted" })
})

export default router