const express = require('express')
const multer = require('multer')
const { supabase } = require('../config/supabase')
const { authenticateUser } = require('../middleware/auth')

const router = express.Router()

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'application/vnd.ms-excel', 'application/msword', 'image/jpeg', 'image/png']
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Invalid file type'))
    }
  }
})

/**
 * @route GET /api/documents
 * @desc Get all documents
 * @access Private
 */
router.get('/', authenticateUser, async (req, res) => {
  try {
    const { 
      category, 
      file_type,
      search,
      limit = 50,
      offset = 0
    } = req.query

    let query = supabase
      .from('documents')
      .select(`
        *,
        profiles(full_name)
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    // Apply filters
    if (category) query = query.eq('category', category)
    if (file_type) query = query.ilike('file_type', `%${file_type}%`)
    if (search) {
      query = query.or(`title.ilike.%${search}%,file_name.ilike.%${search}%`)
    }

    const { data, error, count } = await query

    if (error) throw error

    res.json({
      data: data || [],
      count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    })

  } catch (error) {
    console.error('Get documents error:', error)
    res.status(500).json({
      error: 'Failed to fetch documents',
      message: error.message
    })
  }
})

/**
 * @route POST /api/documents
 * @desc Upload new document
 * @access Private
 */
router.post('/', authenticateUser, upload.single('file'), async (req, res) => {
  try {
    const { title, description, category } = req.body
    const file = req.file

    if (!file) {
      return res.status(400).json({
        error: 'File is required'
      })
    }

    if (!title || !category) {
      return res.status(400).json({
        error: 'Title and category are required'
      })
    }

    // Upload file to Supabase Storage
    const fileExt = file.originalname.split('.').pop()
    const fileName = `${Date.now()}.${fileExt}`
    const filePath = `documents/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype
      })

    if (uploadError) throw uploadError

    // Save document metadata to database
    const documentData = {
      title,
      description: description || '',
      file_name: file.originalname,
      file_path: filePath,
      file_size: file.size,
      file_type: file.mimetype,
      category,
      uploaded_by: req.user.id
    }

    const { data, error } = await supabase
      .from('documents')
      .insert([documentData])
      .select('*')
      .single()

    if (error) throw error

    res.status(201).json({
      message: 'Document uploaded successfully',
      data
    })

  } catch (error) {
    console.error('Upload document error:', error)
    res.status(500).json({
      error: 'Failed to upload document',
      message: error.message
    })
  }
})

/**
 * @route GET /api/documents/:id
 * @desc Get document by ID
 * @access Private
 */
router.get('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from('documents')
      .select(`
        *,
        profiles(full_name)
      `)
      .eq('id', id)
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({
        error: 'Document not found'
      })
    }

    res.json({ data })

  } catch (error) {
    console.error('Get document error:', error)
    res.status(500).json({
      error: 'Failed to fetch document',
      message: error.message
    })
  }
})

/**
 * @route GET /api/documents/:id/download
 * @desc Download document
 * @access Private
 */
router.get('/:id/download', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params

    // Get document info
    const { data: document, error: docError } = await supabase
      .from('documents')
      .select('file_path, file_name, file_type')
      .eq('id', id)
      .single()

    if (docError) throw docError

    if (!document) {
      return res.status(404).json({
        error: 'Document not found'
      })
    }

    // Download file from storage
    const { data: fileData, error: downloadError } = await supabase.storage
      .from('documents')
      .download(document.file_path)

    if (downloadError) throw downloadError

    res.set({
      'Content-Type': document.file_type,
      'Content-Disposition': `attachment; filename="${document.file_name}"`
    })

    const buffer = Buffer.from(await fileData.arrayBuffer())
    res.send(buffer)

  } catch (error) {
    console.error('Download document error:', error)
    res.status(500).json({
      error: 'Failed to download document',
      message: error.message
    })
  }
})

/**
 * @route PUT /api/documents/:id
 * @desc Update document metadata
 * @access Private
 */
router.put('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params
    const { title, description, category } = req.body

    const updateData = {}
    if (title) updateData.title = title
    if (description !== undefined) updateData.description = description
    if (category) updateData.category = category

    const { data, error } = await supabase
      .from('documents')
      .update(updateData)
      .eq('id', id)
      .select('*')
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({
        error: 'Document not found'
      })
    }

    res.json({
      message: 'Document updated successfully',
      data
    })

  } catch (error) {
    console.error('Update document error:', error)
    res.status(500).json({
      error: 'Failed to update document',
      message: error.message
    })
  }
})

/**
 * @route DELETE /api/documents/:id
 * @desc Delete document
 * @access Private
 */
router.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params

    // Get document info first
    const { data: document, error: docError } = await supabase
      .from('documents')
      .select('file_path')
      .eq('id', id)
      .single()

    if (docError) throw docError

    if (!document) {
      return res.status(404).json({
        error: 'Document not found'
      })
    }

    // Delete file from storage
    const { error: storageError } = await supabase.storage
      .from('documents')
      .remove([document.file_path])

    if (storageError) {
      console.error('Storage delete error:', storageError)
      // Continue with database deletion even if storage fails
    }

    // Delete document record
    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', id)

    if (error) throw error

    res.json({
      message: 'Document deleted successfully'
    })

  } catch (error) {
    console.error('Delete document error:', error)
    res.status(500).json({
      error: 'Failed to delete document',
      message: error.message
    })
  }
})

module.exports = router