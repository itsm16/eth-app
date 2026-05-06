import z from 'zod'

class BaseDto{
    static schema = z.object({})

    static validate(data: object){
        const {data: validatedData, error} = this.schema.safeParse(data)
        
        if(error){
            const errors = error.issues.map(err => err.message)
            return {errors, data: null}
        }
        
        return { data: validatedData, errors: null }
    }
}

export default BaseDto